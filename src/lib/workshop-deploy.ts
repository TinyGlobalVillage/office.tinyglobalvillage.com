// workshop-deploy — "build on Mac, ship to RCS" dispatch for the Office deploy button.
// A deploy is spawned DETACHED (a build takes minutes; the Utils tile polls the status
// file), mirroring workshop-engine.ts's engineUpDetached. The heavy lifting lives in the
// RCS-side bash orchestrator utils/scripts/build-pipeline/deploy-dispatch.sh, which resolves
// a build target from build-targets.json (Mac first, RCS only as a guarded last resort).
//
// Split by topic under workshop-deploy/ (t359 R12); this file is the barrel every importer uses.
export { SITE_RE, SHA_RE, mergeStatus, readJsonl } from "./workshop-deploy/shared";
export {
  readDeploy, readDeploys, isDeploying, readBuildTargets, writeBuildTargets, startDeploy,
  type DeployState, type BuildTarget, type BuildTargetsConfig,
} from "./workshop-deploy/jobs";
export {
  readStamp, releaseTargets, readRelease, readReleases, startPromote, startRollback,
  type ReleaseState, type Stamp, type Smoke, type Rollback, type PendingMigration, type MigrationRun, type ReleaseStatus,
} from "./workshop-deploy/release";
export {
  WATCHER_DEFAULTS, sanitizeWatcherConfig, readWatcherConfig, writeWatcherConfig, readWatcherHealth,
  type WatcherConfig, type DirectRouteConfig, type PipelineAlertConfig, type WatcherHealth,
} from "./workshop-deploy/watcher";
export {
  readPromoteRequest, filePromoteRequests, readPromoteRequestHistory, cancelPromoteRequest,
  type PromoteRequest,
} from "./workshop-deploy/promote-requests";
export { readMigrationApprovals, approveMigrations, type MigrationApprovals } from "./workshop-deploy/migration-approvals";
export {
  readDirectRoute, readDirectRouteHistory, requestDirectClose,
  type DirectLease, type DirectRoute, type DirectRouteEvent,
} from "./workshop-deploy/direct-route";
export {
  PIPELINE_FILES, budgetHistoryFiles, readMacSnapshot, readPipeline,
  type BudgetReport, type Blocker, type MacCheckout, type LinkVerdict, type MacSnapshot, type PipelineClient, type Pipeline,
} from "./workshop-deploy/pipeline";
