import { GraphDBRepository } from './graphdb-repository';

describe('Test service: GraphDBRepository', () => {
  it('Should create a GraphDBRepository instance with default values when no parameters are provided', () => {
    // When creating a GraphDBRepository with no parameters
    const repository = new GraphDBRepository();

    // Then default values should be set
    expect(repository).toBeTruthy();
    expect(repository.id).toEqual('');
    expect(repository.title).toEqual('');
    expect(repository.description).toBeNull();
    expect(repository.location).toEqual('');
    expect(repository.writable).toBeFalse();
    expect(repository.readable).toBeFalse();
  });

  it('Should create a GraphDBRepository instance with provided values', () => {
    // Given the parameters for a GraphDBRepository
    const id = 'repo123';
    const title = 'Test Repository';
    const description = 'This is a test repository';
    const location = 'http://example.com/repositories/test';
    const writable = true;
    const readable = true;

    // When creating a GraphDBRepository with parameters
    const repository = new GraphDBRepository(id, title, description, location, writable, readable);

    // Then provided values should be set
    expect(repository).toBeTruthy();
    expect(repository.id).toEqual(id);
    expect(repository.title).toEqual(title);
    expect(repository.description).toEqual(description);
    expect(repository.location).toEqual(location);
    expect(repository.writable).toBeTrue();
    expect(repository.readable).toBeTrue();
  });
});
