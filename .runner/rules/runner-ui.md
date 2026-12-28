# Runner UI: this project

## The checks in the live rows
<a id="checks-in-the-live-rows"></a>
<!-- when: adds=the-runner-ui -->

- **The last check row** shows the latest finished scoped verify (the `quick` check), full verify (the `full` check), tests or build. Its failure lines are verify's `FAIL`, the memory guard's stop, `build FAILED` and a test footer.
- **The lock held row** counts as exclusive the builds, the full test runs, `engine-diff`, the full forms drill and `npm ci`, and as shared the scoped checks.
