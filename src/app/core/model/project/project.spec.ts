import { Project } from './project';
import { ProjectStatus } from '../status/project-status';
import { ProjectStage } from '../status/project-stage';
import { StageStatus } from '../status/stage-status';

describe('Test domain: Project', () => {
  it('Getter and Setter', () => {
    const status = new ProjectStatus(ProjectStage.CONVERSION, StageStatus.DONE);
    const project = new Project('identifier', 'name', status, 'http://tad.fr', {
      createdDate: '10/12/2023',
      lastModifiedDate: undefined
    });

    expect(project.identifier).toEqual('identifier');
    expect(project.name).toEqual('name');
    expect(project.url).toEqual('http://tad.fr');
    expect(project.status).toEqual(status);
    expect(project.audit).toEqual({ createdDate: '10/12/2023', lastModifiedDate: undefined });
  });
});
