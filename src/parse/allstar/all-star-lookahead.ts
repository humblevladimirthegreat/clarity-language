/******************************************************************************
 * Copyright 2022 TypeFox GmbH
 * This program and the accompanying materials are made available under the
 * terms of the MIT License, which is available in the project root.
 ******************************************************************************/
// @ts-nocheck: vendored from chevrotain-allstar 0.5.0 (license in ./LICENSE). Local changes, marked "Ageben:",
// swap the build-time first-token computations for the memoized ones in ./fast-first.ts, and save and seed the DFAs
// for the lookahead cache.

import {
    IToken,
    TokenType,
    tokenMatcher,
    tokenLabel,
    Rule,
    IProductionWithOccurrence,
    NonTerminal,
    Alternation,
    Option,
    RepetitionMandatory,
    RepetitionMandatoryWithSeparator,
    RepetitionWithSeparator,
    Repetition,
    Terminal,
    BaseParser,
    LLkLookaheadStrategy,
    ILookaheadValidationError,
    IOrAlt,
    OptionalProductionType,
    EOF
} from "chevrotain";
import {
    ATN,
    ATNState,
    ATN_RULE_STOP,
    AtomTransition,
    buildATNKey,
    createATN,
    DecisionState,
    EpsilonTransition,
    RuleTransition,
    Transition
} from "./atn.js";
import {
    ATNConfig,
    ATNConfigSet,
    DFA,
    DFAState,
    DFA_ERROR,
    getATNConfigKey
} from "./dfa.js";
import { alternationFirstTokens, optionalFirstTokens, ReachableTokens } from "./fast-first.js";
import min from "lodash-es/min.js";
import flatMap from "lodash-es/flatMap.js";
import uniqBy from "lodash-es/uniqBy.js";
import map from "lodash-es/map.js";
import flatten from "lodash-es/flatten.js";
import forEach from "lodash-es/forEach.js";
import isEmpty from "lodash-es/isEmpty.js";
import reduce from "lodash-es/reduce.js";

// Ageben: the cache keeps its map in `byPredicates`, for `exportDFAs` and `seedDFAs`.
type DFACache = ((predicateSet: PredicateSet) => DFA) & { byPredicates: Record<string, DFA | undefined> }

export type AmbiguityReport = (message: string) => void;

// Ageben: the learned DFAs as plain data, so the Node-only lookahead cache (src/parse/lookahead-cache.ts) can save them
// and seed another parser's. A DFA is stored under its decision and its predicate string (`PredicateSet.toString`). A
// state is [prediction, configs, edges]: its prediction, or -1 when it is not an accept state; each config as its alt,
// its ATN state's place in `atn.states`, its stack's length, then the stack's states' places; each edge as a token type
// index, then the target's index in `states`, or -1 for the error state. An ATN state is saved by its place, not its
// `stateNumber`: `removeState` (./atn.ts) splices states out, so later states reuse numbers and a number can name two.
export type SavedState = [number, number[], number[]]
export type SavedDFA = { decision: number; predicates: string; start: number; states: SavedState[] }

function createDFACache(startState: DecisionState, decision: number): DFACache {
    const map: Record<string, DFA | undefined> = {}
    const cache = (predicateSet) => {
        const key = predicateSet.toString()
        let existing = map[key]
        if (existing !== undefined) {
            return existing
        } else {
            existing = {
                atnStartState: startState,
                decision,
                states: {}
            }
            map[key] = existing
            return existing
        }
    }
    cache.byPredicates = map
    return cache
}

class PredicateSet {
    private predicates: boolean[] = []

    is(index: number): boolean {
        return index >= this.predicates.length || this.predicates[index]
    }

    set(index: number, value: boolean) {
        this.predicates[index] = value
    }

    toString(): string {
        let value = ""
        const size = this.predicates.length
        for (let i = 0; i < size; i++) {
            value += this.predicates[i] === true ? "1" : "0"
        }
        return value
    }
}

interface AdaptivePredictError {
    tokenPath: IToken[]
    possibleTokenTypes: TokenType[]
    actualToken: IToken
}

const EMPTY_PREDICATES = new PredicateSet()

export interface LLStarLookaheadOptions {
    logging?: AmbiguityReport
    // The incomplete flag is used when the input is very likely to be incomplete (e.g. during code completion)
    // In this case, the lookahead strategy will try to make educated guesses on which alternatives are more likely to be correct, even if they don't fully match the input
    incomplete?: boolean
}

export class LLStarLookaheadStrategy extends LLkLookaheadStrategy {

    private atn: ATN;
    private dfas: DFACache[];
    private logging: AmbiguityReport;
    private incomplete: boolean;
    // Maps each rule to the follow states of its call sites, used to compute a
    // decision's true (cross-rule) FOLLOW set for outer-context LL(1) analysis.
    private callers: Map<Rule, ATNState[]>;
    // Ageben: memoized `firstSet`.
    private reachable: ReachableTokens;

    constructor(options?: LLStarLookaheadOptions) {
        super();
        this.logging = options?.logging ?? ((message) => console.log(message));
        this.incomplete = options?.incomplete ?? false;
    }

    override initialize(options: { rules: Rule[] }): void {
        this.atn = createATN(options.rules);
        this.dfas = initATNSimulator(this.atn);
        this.callers = buildCallers(this.atn);
        this.reachable = new ReachableTokens(this.callers);
    }

    // Ageben: what the DFAs are built over, as one string the lookahead cache hashes for its key: each ATN state with
    // its transitions, the decision states, and the token vocabulary (each type's index and categories), on which a
    // DFA's edges and `tokenMatcher` turn. Gate code is left out: a DFA is stored under its predicate values. A state
    // is named by its place in `atn.states`, as the saved configs name it (`SavedState`), then its number.
    grammarKeyMaterial(tokens: readonly TokenType[]): string {
        const place = statePlaces(this.atn)
        const parts: string[] = []
        for (const state of this.atn.states) {
            let line = `${place.get(state)} ${state.stateNumber} ${state.type} ${state.rule.name} ${state.decision ?? ""} ${state.epsilonOnlyTransitions ? 1 : 0}`
            for (const t of state.transitions) {
                if (t instanceof AtomTransition) line += ` t${t.tokenType.tokenTypeIdx}>${place.get(t.target)}`
                else if (t instanceof RuleTransition) line += ` r${t.rule.name}>${place.get(t.target)}/${place.get(t.followState)}`
                else line += ` e>${place.get(t.target)}`
            }
            parts.push(line)
        }
        parts.push(`decisions ${this.atn.decisionStates.map((s) => place.get(s)).join(",")}`)
        for (const type of [EOF, ...tokens].sort((a, b) => a.tokenTypeIdx - b.tokenTypeIdx)) {
            parts.push(`token ${type.name} ${type.tokenTypeIdx} ${(type.categoryMatches ?? []).join(",")}`)
        }
        return parts.join("\n")
    }

    // Ageben: the number of DFA states this parser computed itself, not seeded.
    learnedStates(): number {
        let count = 0
        for (const cache of this.dfas) {
            for (const dfa of Object.values(cache.byPredicates)) count += dfa.learned ?? 0
        }
        return count
    }

    // Ageben: the DFAs as `SavedDFA` data, each state found from the start along the edges (a seeded state joins
    // `dfa.states` only once its DFA learns). An accept state is saved without its configs, which no prediction reads.
    exportDFAs(): SavedDFA[] {
        const out: SavedDFA[] = []
        const place = statePlaces(this.atn)
        this.dfas.forEach((cache, decision) => {
            for (const [predicates, dfa] of Object.entries(cache.byPredicates)) {
                if (dfa?.start === undefined) continue
                const states: DFAState[] = [dfa.start]
                const index = new Map([[dfa.start, 0]])
                for (let i = 0; i < states.length; i++) {
                    for (const target of Object.values(states[i].edges)) {
                        if (target !== DFA_ERROR && !index.has(target)) {
                            index.set(target, states.length)
                            states.push(target)
                        }
                    }
                }
                out.push({
                    decision,
                    predicates,
                    start: 0,
                    states: states.map((state) => [
                        state.isAcceptState ? state.prediction : -1,
                        state.isAcceptState ? [] : state.savedConfigs ?? state.configs.elements.flatMap((c) => [c.alt, place.get(c.state), c.stack.length, ...c.stack.map((s) => place.get(s))]),
                        Object.entries(state.edges).flatMap(([token, target]) => [Number(token), target === DFA_ERROR ? -1 : index.get(target)]),
                    ]),
                })
            }
        })
        return out
    }

    // Ageben: seeds the DFAs from `exportDFAs` data of a parser with the same `grammarKeyMaterial`, leaving a DFA this
    // parser already started as it is. False, with nothing seeded, when the data does not fit this ATN.
    seedDFAs(saved: readonly SavedDFA[]): boolean {
        const built: [DFACache, string, DFA][] = []
        for (const entry of saved) {
            const cache = Number.isInteger(entry?.decision) ? this.dfas[entry.decision] : undefined
            if (cache === undefined || typeof entry.predicates !== "string" || !/^[01]*$/.test(entry.predicates)) return false
            const dfa = seededDFA(this.atn, entry)
            if (dfa === undefined) return false
            built.push([cache, entry.predicates, dfa])
        }
        for (const [cache, predicates, dfa] of built) {
            if (cache.byPredicates[predicates] === undefined) cache.byPredicates[predicates] = dfa
        }
        return true
    }

    override validateAmbiguousAlternationAlternatives(): ILookaheadValidationError[] {
        return [];
    }

    override validateEmptyOrAlternatives(): ILookaheadValidationError[] {
        return [];
    }

    override buildLookaheadForAlternation(options: {
        prodOccurrence: number;
        rule: Rule;
        maxLookahead: number;
        hasPredicates: boolean;
        dynamicTokensEnabled: boolean
    }): (this: BaseParser, orAlts?: IOrAlt<any>[] | undefined) => number | undefined {
        const { prodOccurrence, rule, hasPredicates, dynamicTokensEnabled } = options;
        const dfas = this.dfas;
        const logging = this.logging;
        const incomplete = this.incomplete;
        const key = buildATNKey(rule, 'Alternation', prodOccurrence);
        const decisionState = this.atn.decisionMap[key];
        const decisionIndex = decisionState.decision;
        const partialAlts: (TokenType | undefined)[][] =
            // Ageben: was `getLookaheadPaths({ maxLookahead: 1, prodType: "Alternation", ... })` mapped to each path's first token.
            alternationFirstTokens(rule, prodOccurrence)

        if (isLL1Sequence(partialAlts, false) && !dynamicTokensEnabled) {
            const choiceToAlt = reduce(
                partialAlts,
                (result, currAlt, idx) => {
                    forEach(currAlt, (currTokType) => {
                        if (currTokType) {
                            result[currTokType.tokenTypeIdx!] = idx
                            forEach(currTokType.categoryMatches!, (currExtendingType) => {
                                result[currExtendingType] = idx
                            })
                        }
                    })
                    return result
                },
                {} as Record<number, number>
            )

            if (hasPredicates) {
                return function (this: BaseParser, orAlts) {
                    const nextToken = this.LA_FAST(1)
                    const prediction: number | undefined = choiceToAlt[nextToken.tokenTypeIdx]
                    if (orAlts !== undefined && prediction !== undefined) {
                        const gate = orAlts[prediction]?.GATE
                        if (gate !== undefined && gate.call(this) === false) {
                            return undefined;
                        }
                    }
                    return prediction
                }
            } else {
                return function (this: BaseParser): number | undefined {
                    const nextToken = this.LA_FAST(1)
                    return choiceToAlt[nextToken.tokenTypeIdx];
                }
            }
        } else if (hasPredicates) {
            return function (this: BaseParser, orAlts) {
                const predicates = new PredicateSet()
                const length = orAlts === undefined ? 0 : orAlts.length
                for (let i = 0; i < length; i++) {
                    const gate = orAlts?.[i].GATE
                    predicates.set(i, gate === undefined || gate.call(this))
                }
                const result = adaptivePredict.call(this, dfas, decisionIndex, predicates, logging, incomplete);
                return typeof result === 'number' ? result : undefined;
            }
        } else {
            return function (this: BaseParser) {
                const result = adaptivePredict.call(this, dfas, decisionIndex, EMPTY_PREDICATES, logging, incomplete);
                return typeof result === 'number' ? result : undefined;
            }
        }
    }

    override buildLookaheadForOptional(options: {
        prodOccurrence: number;
        prodType: OptionalProductionType;
        rule: Rule;
        maxLookahead: number;
        dynamicTokensEnabled: boolean
    }): (this: BaseParser) => boolean {
        const { prodOccurrence, rule, prodType, dynamicTokensEnabled } = options;
        const dfas = this.dfas;
        const logging = this.logging;
        const incomplete = this.incomplete;
        const reachable = this.reachable;
        const key = buildATNKey(rule, prodType, prodOccurrence);
        const decisionState = this.atn.decisionMap[key];
        const decisionIndex = decisionState.decision;
        // Ageben: was `getLookaheadPaths({ maxLookahead: 1, ... })` mapped to each path's first token.
        const alts = optionalFirstTokens(rule, prodOccurrence, prodType)
        
          if (isLL1Sequence(alts) && alts[0][0] && !dynamicTokensEnabled && !optionalHasFollowConflict(decisionState, prodType, reachable)) {
            const alt = alts[0]
            const singleTokensTypes = flatten(alt)
        
            if (
              singleTokensTypes.length === 1 &&
              isEmpty(singleTokensTypes[0].categoryMatches)
            ) {
              const expectedTokenType = singleTokensTypes[0]
              const expectedTokenUniqueKey = expectedTokenType.tokenTypeIdx
        
              return function (this: BaseParser): boolean {
                return this.LA_FAST(1).tokenTypeIdx === expectedTokenUniqueKey
              }
            } else {
              const choiceToAlt = reduce(
                singleTokensTypes,
                (result, currTokType) => {
                  if (currTokType !== undefined) {
                    result[currTokType.tokenTypeIdx!] = true
                    forEach(currTokType.categoryMatches, (currExtendingType) => {
                      result[currExtendingType] = true
                    })
                  }
                  return result
                },
                {} as Record<number, boolean>
              )
        
              return function (this: BaseParser): boolean {
                const nextToken = this.LA_FAST(1)
                return choiceToAlt[nextToken.tokenTypeIdx] === true
              }
            }
          }
          return function (this: BaseParser) {
            const result = adaptivePredict.call(this, dfas, decisionIndex, EMPTY_PREDICATES, logging, incomplete)
              return typeof result === "object" ? false : result === 0;
          }
    }

}

function isLL1Sequence(sequences: (TokenType | undefined)[][], allowEmpty = true): boolean {
    const fullSet = new Set<number>()

    for (const alt of sequences) {
        const altSet = new Set<number>()
        for (const tokType of alt) {
            if (tokType === undefined) {
                if (allowEmpty) {
                    // Epsilon production encountered
                    break
                } else {
                    return false;
                }
            }
            const indices = [tokType.tokenTypeIdx!].concat(tokType.categoryMatches!)
            for (const index of indices) {
                if (fullSet.has(index)) {
                    if (!altSet.has(index)) {
                        return false
                    }
                } else {
                    fullSet.add(index)
                    altSet.add(index)
                }
            }
        }
    }
    return true
}

// Maps each rule to the follow states of its call sites, so a decision's true
// (cross-rule) FOLLOW set can be computed by continuing into the enclosing context.
export function buildCallers(atn: ATN): Map<Rule, ATNState[]> {
    const callers = new Map<Rule, ATNState[]>()
    for (const state of atn.states) {
        for (const transition of state.transitions) {
            if (transition instanceof RuleTransition) {
                let followStates = callers.get(transition.rule)
                if (followStates === undefined) {
                    followStates = []
                    callers.set(transition.rule, followStates)
                }
                followStates.push(transition.followState)
            }
        }
    }
    return callers
}

// Collects the set of token type indices reachable first from `start`, following
// epsilon and rule (descend into callee) edges. When `callers` is provided and a
// rule-stop state is reached, the traversal continues into every caller's follow
// state, yielding the cross-rule FOLLOW set (outer context). The shared visited
// set guards against infinite recursion through recursive or transitive follows.
// Ageben: kept as the reference `ReachableTokens` is tested against.
export function firstSet(start: ATNState, callers?: Map<Rule, ATNState[]>): Set<number> {
    const result = new Set<number>()
    const visited = new Set<ATNState>()
    const queue: ATNState[] = [start]
    while (queue.length > 0) {
        const current = queue.shift()!
        if (visited.has(current)) {
            continue
        }
        visited.add(current)
        if (current.type === ATN_RULE_STOP) {
            if (callers !== undefined) {
                const followStates = callers.get(current.rule)
                if (followStates !== undefined) {
                    queue.push(...followStates)
                }
            }
            continue
        }
        for (const transition of current.transitions) {
            if (transition instanceof AtomTransition) {
                result.add(transition.tokenType.tokenTypeIdx!)
                for (const category of transition.tokenType.categoryMatches!) {
                    result.add(category)
                }
            } else {
                // Epsilon and rule transitions: descend into the target
                queue.push(transition.target)
            }
        }
    }
    return result
}

// Reports whether an optional/loop guard's local LL(1) decision would be wrong
// once the outer context is taken into account. This happens when the tokens
// that enter (or continue) the production overlap with the tokens that can
// follow it after exiting. A single lookahead token then cannot decide, so the
// decision must fall back to LL(*) adaptive prediction.
function optionalHasFollowConflict(
    decisionState: DecisionState,
    prodType: OptionalProductionType,
    reachable: ReachableTokens
): boolean {
    // The mandatory-with-separator loop places its exit edge at index 0 and its
    // continue (via separator) edge at index 1; every other production is reversed.
    const sepPlus = prodType === "RepetitionMandatoryWithSeparator"
    const enterTransition = decisionState.transitions[sepPlus ? 1 : 0]
    const exitTransition = decisionState.transitions[sepPlus ? 0 : 1]
    if (enterTransition === undefined || exitTransition === undefined) {
        return false
    }
    // Ageben: was `firstSet(enterTransition.target)` and `firstSet(exitTransition.target, callers)`.
    const enter = reachable.from(enterTransition.target, false)
    const exit = reachable.from(exitTransition.target, true)
    for (const id of enter) {
        if (exit.has(id)) {
            return true
        }
    }
    return false
}

function initATNSimulator(atn: ATN): DFACache[] {
    const decisionLength = atn.decisionStates.length
    const decisionToDFA: DFACache[] = Array(decisionLength)
    for (let i = 0; i < decisionLength; i++) {
        decisionToDFA[i] = createDFACache(atn.decisionStates[i], i)
    }
    return decisionToDFA;
}

function adaptivePredict(
    this: BaseParser,
    dfaCaches: DFACache[],
    decision: number,
    predicateSet: PredicateSet,
    logging: AmbiguityReport,
    incomplete: boolean
): number | AdaptivePredictError {
    const dfa = dfaCaches[decision](predicateSet)
    let start = dfa.start
    if (start === undefined) {
        const closure = computeStartState(dfa.atnStartState as ATNState)
        start = addDFAState(dfa, newDFAState(closure))
        dfa.start = start
    }

    const alt = performLookahead.apply(this, [dfa, start, predicateSet, logging, incomplete])
    return alt
}

function performLookahead(
    this: BaseParser,
    dfa: DFA,
    s0: DFAState,
    predicateSet: PredicateSet,
    logging: AmbiguityReport,
    incomplete: boolean,
): number | AdaptivePredictError {
    let previousD = s0

    let i = 1
    const path: IToken[] = []
    // Using LA_FAST is fine here
    let t = this.LA_FAST(i++)

    while (true) {
        let d = getExistingTargetState(previousD, t)
        if (d === undefined) {
            d = computeLookaheadTarget.apply(this, [dfa, previousD, t, i, predicateSet, logging])
        }

        if (d === DFA_ERROR) {
            return buildAdaptivePredictError(path, previousD, t)
        }

        if (d.isAcceptState === true) {
            if (incomplete === true && tokenMatcher(t, EOF)) {
                // We run into this case, when we reached the end of the input, but we are in the middle of evaluating a lookahead sequence
                // The sequence is incomplete, but we can still make an educated guess on which alternative is more likely to be correct
                const bestGuess = getBestGuess(previousD, predicateSet)
                if (bestGuess !== undefined) {
                    return bestGuess
                }
            }
            return d.prediction
        }

        previousD = d
        path.push(t)
        // We might be reading out of bounds
        // Therefore, no LA_FAST here
        t = this.LA(i++)
    }
}

function computeLookaheadTarget(
    this: BaseParser,
    dfa: DFA,
    previousD: DFAState,
    token: IToken,
    lookahead: number,
    predicateSet: PredicateSet,
    logging: AmbiguityReport
): DFAState {
    const reach = computeReachSet(previousD.configs, token, predicateSet)
    if (reach.size === 0) {
        addDFAEdge(dfa, previousD, token, DFA_ERROR)
        return DFA_ERROR
    }

    let newState = newDFAState(reach)
    const predictedAlt = getUniqueAlt(reach, predicateSet)

    if (predictedAlt !== undefined) {
        newState.isAcceptState = true
        newState.prediction = predictedAlt
        newState.configs.uniqueAlt = predictedAlt
    } else if (hasConflictTerminatingPrediction(reach)) {
        const prediction = min(reach.alts)!
        newState.isAcceptState = true
        newState.prediction = prediction
        newState.configs.uniqueAlt = prediction
        reportLookaheadAmbiguity.apply(this, [dfa, lookahead, reach.alts, logging])
    }

    newState = addDFAEdge(dfa, previousD, token, newState)
    return newState
}

function reportLookaheadAmbiguity(
    this: BaseParser,
    dfa: DFA,
    lookahead: number,
    ambiguityIndices: number[],
    logging: AmbiguityReport
) {
    const prefixPath: TokenType[] = []
    for (let i = 1; i <= lookahead; i++) {
        prefixPath.push(this.LA(i).tokenType)
    }
    const atnState = dfa.atnStartState
    const topLevelRule = atnState.rule
    const production = atnState.production
    const message = buildAmbiguityError({
        topLevelRule,
        ambiguityIndices,
        production,
        prefixPath
    })
    logging(message)
}

function buildAmbiguityError(options: {
    topLevelRule: Rule
    prefixPath: TokenType[]
    ambiguityIndices: number[]
    production: IProductionWithOccurrence
}): string {
    const pathMsg = map(options.prefixPath, (currtok) =>
        tokenLabel(currtok)
    ).join(", ")
    const occurrence =
        options.production.idx === 0 ? "" : options.production.idx
    let currMessage =
        `Ambiguous Alternatives Detected: <${options.ambiguityIndices.join(
            ", "
        )}> in <${getProductionDslName(options.production)}${occurrence}>` +
        ` inside <${options.topLevelRule.name}> Rule,\n` +
        `<${pathMsg}> may appears as a prefix path in all these alternatives.\n`

    currMessage =
        currMessage +
        `See: https://chevrotain.io/docs/guide/resolving_grammar_errors.html#AMBIGUOUS_ALTERNATIVES\n` +
        `For Further details.`
    return currMessage
}

function getProductionDslName(prod: IProductionWithOccurrence): string {
    if (prod instanceof NonTerminal) {
        return "SUBRULE"
    } else if (prod instanceof Option) {
        return "OPTION"
    } else if (prod instanceof Alternation) {
        return "OR"
    } else if (prod instanceof RepetitionMandatory) {
        return "AT_LEAST_ONE"
    } else if (prod instanceof RepetitionMandatoryWithSeparator) {
        return "AT_LEAST_ONE_SEP"
    } else if (prod instanceof RepetitionWithSeparator) {
        return "MANY_SEP"
    } else if (prod instanceof Repetition) {
        return "MANY"
    } else if (prod instanceof Terminal) {
        return "CONSUME"
    } else {
        throw Error("non exhaustive match")
    }
}

function buildAdaptivePredictError(
    path: IToken[],
    previous: DFAState,
    current: IToken
): AdaptivePredictError {
    const nextTransitions = flatMap(
        previous.configs.elements,
        (e) => e.state.transitions
    )
    const nextTokenTypes = uniqBy(
        nextTransitions
            .filter((e): e is AtomTransition => e instanceof AtomTransition)
            .map((e) => e.tokenType),
        (e) => e.tokenTypeIdx
    )
    return {
        actualToken: current,
        possibleTokenTypes: nextTokenTypes,
        tokenPath: path
    }
}

function getExistingTargetState(
    state: DFAState,
    token: IToken
): DFAState | undefined {
    return state.edges[token.tokenTypeIdx]
}

function computeReachSet(
    configs: ATNConfigSet,
    token: IToken,
    predicateSet: PredicateSet
): ATNConfigSet {
    const intermediate = new ATNConfigSet()
    const skippedStopStates: ATNConfig[] = []

    for (const c of configs.elements) {
        if (predicateSet.is(c.alt) === false) {
            continue
        }
        if (c.state.type === ATN_RULE_STOP) {
            skippedStopStates.push(c)
            continue
        }
        const transitionLength = c.state.transitions.length
        for (let i = 0; i < transitionLength; i++) {
            const transition = c.state.transitions[i]
            const target = getReachableTarget(transition, token)
            if (target !== undefined) {
                intermediate.add({
                    state: target,
                    alt: c.alt,
                    stack: c.stack
                })
            }
        }
    }

    let reach: ATNConfigSet | undefined

    if (skippedStopStates.length === 0 && intermediate.size === 1) {
        reach = intermediate
    }

    if (reach === undefined) {
        reach = new ATNConfigSet()
        for (const c of intermediate.elements) {
            closure(c, reach)
        }
    }

    if (skippedStopStates.length > 0 && !hasConfigInRuleStopState(reach)) {
        for (const c of skippedStopStates) {
            reach.add(c)
        }
    }

    return reach
}

function getReachableTarget(
    transition: Transition,
    token: IToken
): ATNState | undefined {
    if (
        transition instanceof AtomTransition &&
        tokenMatcher(token, transition.tokenType)
    ) {
        return transition.target
    }
    return undefined
}

function getUniqueAlt(
    configs: ATNConfigSet,
    predicateSet: PredicateSet
): number | undefined {
    let alt: number | undefined
    for (const c of configs.elements) {
        if (predicateSet.is(c.alt) === true) {
            if (alt === undefined) {
                alt = c.alt
            } else if (alt !== c.alt) {
                return undefined
            }
        }
    }
    return alt
}

function newDFAState(closure: ATNConfigSet): DFAState {
    return {
        configs: closure,
        edges: {},
        isAcceptState: false,
        prediction: -1
    }
}

// Ageben: a DFA rebuilt from one `SavedDFA`, or undefined when the data does not fit the ATN. Each state's configs
// are built only when a prediction reads them (a miss from that state), in their saved order and from the ATN states
// at their saved places, so the key is the one a cold parser gave the state; the states join `dfa.states` only when
// the DFA first learns a state (`addDFAState`).
function seededDFA(atn: ATN, entry: SavedDFA): DFA | undefined {
    if (!Array.isArray(entry.states)) return undefined
    const states: DFAState[] = []
    for (const saved of entry.states) {
        if (!Array.isArray(saved) || saved.length !== 3 || !Number.isInteger(saved[0]) || !Array.isArray(saved[1]) || !Array.isArray(saved[2])) return undefined
        if (!fitsATN(atn, saved[1])) return undefined
        const state = newDFAState(undefined)
        if (saved[0] >= 0) {
            state.isAcceptState = true
            state.prediction = saved[0]
        } else {
            state.savedConfigs = saved[1]
            Object.defineProperty(state, "configs", {
                configurable: true,
                enumerable: true,
                get() {
                    const configs = new ATNConfigSet()
                    for (let i = 0; i < this.savedConfigs.length; i += 3 + this.savedConfigs[i + 2]) {
                        const flat = this.savedConfigs
                        configs.add({ alt: flat[i], state: atn.states[flat[i + 1]], stack: flat.slice(i + 3, i + 3 + flat[i + 2]).map((n) => atn.states[n]) })
                    }
                    this.seedKey = configs.key
                    configs.finalize()
                    Object.defineProperty(this, "configs", { value: configs, writable: true, enumerable: true })
                    return configs
                },
            })
        }
        states.push(state)
    }
    for (let n = 0; n < states.length; n++) {
        const edges = entry.states[n][2]
        if (edges.length % 2 !== 0) return undefined
        for (let i = 0; i < edges.length; i += 2) {
            const target = edges[i + 1] === -1 ? DFA_ERROR : Number.isInteger(edges[i + 1]) ? states[edges[i + 1]] : undefined
            if (!Number.isInteger(edges[i]) || target === undefined) return undefined
            states[n].edges[edges[i]] = target
        }
    }
    const start = Number.isInteger(entry.start) ? states[entry.start] : undefined
    if (start === undefined) return undefined
    return { atnStartState: atn.decisionStates[entry.decision], decision: entry.decision, states: {}, start, seeded: states.filter((s) => !s.isAcceptState) }
}

// Ageben: each ATN state's place in `atn.states`, by which `SavedState` configs name it.
function statePlaces(atn: ATN): Map<ATNState, number> {
    return new Map(atn.states.map((state, place) => [state, place]))
}

// Ageben: whether a saved config list is whole: each config an alt, an ATN state's place and a stack length, then that
// many places.
function fitsATN(atn: ATN, flat: unknown[]): boolean {
    const isState = (n: unknown): boolean => Number.isInteger(n) && n >= 0 && n < atn.states.length
    for (let i = 0; i < flat.length; ) {
        const depth = flat[i + 2]
        if (!Number.isInteger(flat[i]) || !isState(flat[i + 1]) || !Number.isInteger(depth) || depth < 0 || i + 3 + depth > flat.length) return false
        for (let j = i + 3; j < i + 3 + depth; j++) {
            if (!isState(flat[j])) return false
        }
        i += 3 + depth
    }
    return true
}

function addDFAEdge(
    dfa: DFA,
    from: DFAState,
    token: IToken,
    to: DFAState
): DFAState {
    to = addDFAState(dfa, to)
    from.edges[token.tokenTypeIdx] = to
    return to
}

function addDFAState(dfa: DFA, state: DFAState): DFAState {
    if (state === DFA_ERROR) {
        return state
    }
    // Ageben: a seeded DFA's states join the map the first time it learns, so a state it learns can loop back to one.
    if (dfa.seeded !== undefined) {
        for (const seeded of dfa.seeded) {
            void seeded.configs
            dfa.states[seeded.seedKey] ??= seeded
        }
        dfa.seeded = undefined
    }
    // Repetitions have the same config set
    // Therefore, storing the key of the config in a map allows us to create a loop in our DFA
    const mapKey = state.configs.key
    const existing = dfa.states[mapKey]
    if (existing !== undefined) {
        return existing
    }
    state.configs.finalize()
    dfa.states[mapKey] = state
    // Ageben: counted, so the lookahead cache saves only what a process learned.
    dfa.learned = (dfa.learned ?? 0) + 1
    return state
}

function computeStartState(atnState: ATNState): ATNConfigSet {
    const configs = new ATNConfigSet()

    const numberOfTransitions = atnState.transitions.length
    for (let i = 0; i < numberOfTransitions; i++) {
        const target = atnState.transitions[i].target
        const config: ATNConfig = {
            state: target,
            alt: i,
            stack: []
        }
        closure(config, configs)
    }

    return configs
}

function closure(config: ATNConfig, configs: ATNConfigSet): void {
    const p = config.state

    if (p.type === ATN_RULE_STOP) {
        if (config.stack.length > 0) {
            const atnStack = [...config.stack]
            const followState = atnStack.pop()!
            const followConfig: ATNConfig = {
                state: followState,
                alt: config.alt,
                stack: atnStack
            }
            closure(followConfig, configs)
        } else {
            // Dipping into outer context, simply add the config
            // This will stop computation once every config is at the rule stop state
            configs.add(config)
        }
        return
    }

    if (!p.epsilonOnlyTransitions) {
        configs.add(config)
    }

    const transitionLength = p.transitions.length
    for (let i = 0; i < transitionLength; i++) {
        const transition = p.transitions[i]
        const c = getEpsilonTarget(config, transition)

        if (c !== undefined) {
            closure(c, configs)
        }
    }
}

function getEpsilonTarget(
    config: ATNConfig,
    transition: Transition
): ATNConfig | undefined {
    if (transition instanceof EpsilonTransition) {
        return {
            state: transition.target,
            alt: config.alt,
            stack: config.stack
        }
    } else if (transition instanceof RuleTransition) {
        const stack = [...config.stack, transition.followState]
        return {
            state: transition.target,
            alt: config.alt,
            stack
        }
    }
    return undefined
}

function hasConfigInRuleStopState(configs: ATNConfigSet): boolean {
    for (const c of configs.elements) {
        if (c.state.type === ATN_RULE_STOP) {
            return true
        }
    }
    return false
}

function allConfigsInRuleStopStates(configs: ATNConfigSet): boolean {
    for (const c of configs.elements) {
        if (c.state.type !== ATN_RULE_STOP) {
            return false
        }
    }
    return true
}

function hasConflictTerminatingPrediction(configs: ATNConfigSet): boolean {
    if (allConfigsInRuleStopStates(configs)) {
        return true
    }
    const altSets = getConflictingAltSets(configs.elements)
    const heuristic =
        hasConflictingAltSet(altSets) && !hasStateAssociatedWithOneAlt(altSets)
    return heuristic
}

function getConflictingAltSets(
    configs: readonly ATNConfig[]
): Map<string, Record<number, boolean>> {
    const configToAlts = new Map<string, Record<number, boolean>>()
    for (const c of configs) {
        const key = getATNConfigKey(c, false)
        let alts = configToAlts.get(key)
        if (alts === undefined) {
            alts = {}
            configToAlts.set(key, alts)
        }
        alts[c.alt] = true
    }
    return configToAlts
}

function hasConflictingAltSet(
    altSets: Map<string, Record<number, boolean>>
): boolean {
    for (const value of Array.from(altSets.values())) {
        if (Object.keys(value).length > 1) {
            return true
        }
    }
    return false
}

function hasStateAssociatedWithOneAlt(
    altSets: Map<string, Record<number, boolean>>
): boolean {
    for (const value of Array.from(altSets.values())) {
        if (Object.keys(value).length === 1) {
            return true
        }
    }
    return false
}

function getBestGuess(state: DFAState, predicateSet: PredicateSet): number | undefined {
    let bestAlt: number | undefined = undefined
    for (const c of state.configs.elements) {
        // Ignore invalid and stop states
        if (predicateSet.is(c.alt) === false || c.state.type === ATN_RULE_STOP) {
            continue
        }
        if (bestAlt === undefined) {
            bestAlt = c.alt
        } else if (bestAlt !== c.alt) {
            return undefined;
        }
    }
    return bestAlt;
}
