import { Project } from '../../app/core/model/project/project';
import { Job } from '../../app/core/model/job/job';
import { JobStatus } from '../../app/core/model/job/job-status';
import { ProjectStatus } from '../../app/core/model/status/project-status';
import { ProjectStage } from '../../app/core/model/status/project-stage';
import { StageStatus } from '../../app/core/model/status/stage-status';

const ProjectStages: ProjectStage[] = Object.values(ProjectStage) as ProjectStage[];
const StageStatuses: StageStatus[] = Object.values(StageStatus) as StageStatus[];
const generateProjectStatus = (index: number): ProjectStatus =>
  new ProjectStatus(getStatusAt(index, ProjectStages), getStatusAt(index, StageStatuses));

const JobStatuses: JobStatus[] = Object.values(JobStatus) as JobStatus[];

const randomBetween = (min: number, max: number) => Math.max(Math.ceil(Math.random() * max), min);
const getStatusAt = <T = ProjectStage | StageStatus | JobStatus>(index: number, statuses: T[]): T =>
  statuses[index % statuses.length];

export const generateProjects: (number?: number) => Project[] = (
  total: number = randomBetween(30, 50)
) =>
  Array.from(Array(total).keys()).reduce((memo: Project[], i: number) => {
    const date: string = new Date().toDateString();
    memo.push(
      new Project(`Id${i}`, `Project_${i}`, generateProjectStatus(i), undefined, {
        lastModifiedDate: date,
        createdDate: date
      })
    );

    return memo;
  }, []);

const DAY_MS = 24 * 3600 * 1000;

export const generateJobs = (n?: number, projectId?: string): Job[] =>
  Array.from(Array(n || Math.max(Math.ceil(Math.random() * 50), 30)).keys()).reduce(
    (memo: Job[], i: number) => {
      const startedTimeDiff = new Date(Date.now() - randomBetween(30, 50) * DAY_MS).toDateString();
      const status = getStatusAt(i, JobStatuses);
      const endedTimeDiff =
        status === JobStatus.SUCCESS
          ? new Date(Date.now() - randomBetween(1, 29) * DAY_MS).toDateString()
          : undefined;

      memo.push(
        new Job(
          `jobId${i}`,
          projectId ?? 'projectId',
          `My job ${i}`,
          startedTimeDiff,
          endedTimeDiff,
          status,
          `Long Message for job ${i} that should probably overflow`,
          `Reason for job ${i}, also long enough to make sure it doesn't break the container rendering`
        )
      );
      return memo;
    },
    []
  );
