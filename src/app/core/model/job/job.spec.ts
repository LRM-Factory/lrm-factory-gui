import { Job } from './job';
import { JobStatus } from './job-status';

describe('Test Job', () => {
  it('Should get and set', () => {
    const job = new Job(
      'id1',
      'projectId1',
      'Job1',
      '01/01/2021',
      '02/01/2021',
      JobStatus.SUCCESS,
      'Message For Job',
      'Reason For Job'
    );
    expect(job.identifier).toEqual('id1');
    expect(job.type).toEqual('Job1');
    expect(job.startedDate).toEqual('01/01/2021');
    expect(job.endedDate).toEqual('02/01/2021');
    expect(job.status).toEqual(JobStatus.SUCCESS);
    expect(job.message).toEqual('Message For Job');
    expect(job.reason).toEqual('Reason For Job');
  });
});
