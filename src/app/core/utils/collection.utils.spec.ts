import { ITreeNode } from '../../shared/components/interface/tree-node.interface';
import {
  areAllCollectionNotEmpty,
  findFirst,
  findFirstInTree,
  findParents,
  isCollectionPopulated,
  isOneCollectionNotEmpty,
  safeSize
} from './collection.utils';

class ITestTreeNode implements ITreeNode {
  constructor(
    public data?: number,
    public children: ITestTreeNode[] = []
  ) {}
}

describe('Test collection utils', () => {
  let tree: ITestTreeNode[];
  let rootNode: ITestTreeNode;
  let grandchild1: ITestTreeNode;
  let grandchild2: ITestTreeNode;
  let grandchild3: ITestTreeNode;
  let grandchild4: ITestTreeNode;
  let child1: ITestTreeNode;
  let child2: ITestTreeNode;
  let child3: ITestTreeNode;
  let child4: ITestTreeNode;
  let root1: ITestTreeNode;
  let root2: ITestTreeNode;

  beforeEach(() => {
    // Level 4
    grandchild1 = new ITestTreeNode(8);
    grandchild2 = new ITestTreeNode(9);
    grandchild3 = new ITestTreeNode(10);
    grandchild4 = new ITestTreeNode(11);

    // Level 3
    child1 = new ITestTreeNode(4, [grandchild1, grandchild2]);
    child2 = new ITestTreeNode(5, [grandchild3, grandchild4]);
    child3 = new ITestTreeNode(6);
    child4 = new ITestTreeNode(7);

    // Level 2
    root1 = new ITestTreeNode(2, [child1, child2]);
    root2 = new ITestTreeNode(3, [child3, child4]);

    // Level 1
    rootNode = new ITestTreeNode(1, [root1, root2]);
    tree = [rootNode];
  });
  describe('Test FindParentNodes', () => {
    it('Should return the parents', () => {
      expect(findParents(tree, child3)).toEqual([rootNode, root2]);
    });
  });

  describe('Test findFirstInTree', () => {
    it('Should return the element if it matches', () => {
      // Given the element we're looking for is grandchild4 and has a data value of 11
      expect(grandchild4.data).toEqual(11);

      // When we call findFirstInTree
      const result: ITestTreeNode | undefined = findFirstInTree(
        tree,
        (n: ITestTreeNode) => n.data === 11
      );

      // Then result should be grandchild4
      expect(result).toEqual(grandchild4);
    });
    it('Should return undefined if no matches', () => {
      // Given no element has a data value of -1

      // When we call findFirstInTree
      const result: ITestTreeNode | undefined = findFirstInTree(
        tree,
        (n: ITestTreeNode) => n.data === -1
      );

      // Then result should be undefined
      expect(result).toBeUndefined();
    });
    it('Should return undefined if no tree', () => {
      expect(findFirstInTree(undefined, () => true)).toBeUndefined();
      expect(findFirstInTree([], () => true)).toBeUndefined();
    });
  });
  describe('Test findFirst function', () => {
    it('should return first element if no predicate', () => {
      expect(findFirst([1, 2, 3])).toEqual(1);
    });
    it('should return first element matching predicate', () => {
      expect(findFirst([1, 2, 3], (n: number) => n === 2)).toEqual(2);
    });
    it('should return undefined and not crash', () => {
      expect(findFirst([])).toBeUndefined();
      expect(findFirst(undefined)).toBeUndefined();
    });
  });
  describe('Test safeSize', () => {
    it('should return 0 if size is undefined', () => {
      expect(safeSize(undefined)).toEqual(0);
    });

    it('should return 0 if collection is empty', () => {
      expect(safeSize([])).toEqual(0);
    });

    it('should return collection length', () => {
      const collection = ['element1', 'element2', 'element3'];
      expect(safeSize(collection)).toEqual(3);
    });
  });
  describe('Test isCollectionPopulated', () => {
    it('should return false if the collection is undefined', () => {
      expect(isCollectionPopulated(undefined)).toEqual(false);
    });

    it('should return false if the collection is empty', () => {
      expect(isCollectionPopulated([])).toEqual(false);
    });

    it('should return true if the collection is not empty', () => {
      const collection = ['element1', 'element2', 'element3'];
      expect(isCollectionPopulated(collection)).toEqual(true);
    });
  });
  describe('Test isOneCollectionNotEmpty', () => {
    it('should return false if all collections are undefined or empty', () => {
      expect(isOneCollectionNotEmpty(undefined, [])).toEqual(false);
    });

    it('should return true if at least one collection is not empty', () => {
      const collection1: string[] = ['element1', 'element2', 'element3'];
      const collection2: string[] = [];
      expect(isOneCollectionNotEmpty(collection1, collection2)).toEqual(true);
    });

    it('should return true if all collections are not empty', () => {
      const collection1: string[] = ['element1', 'element2', 'element3'];
      const collection2: string[] = ['element4', 'element5'];
      expect(isOneCollectionNotEmpty(collection1, collection2)).toEqual(true);
    });
  });
  describe('Test areAllCollectionNotEmpty', () => {
    it('should return false if all collections are undefined or empty', () => {
      expect(areAllCollectionNotEmpty(undefined, [])).toEqual(false);
    });

    it('should return false if at least one collection is empty', () => {
      const collection1: string[] = ['element1', 'element2', 'element3'];
      const collection2: string[] = [];
      expect(areAllCollectionNotEmpty(collection1, collection2)).toEqual(false);
    });

    it('should return true if all collections are not empty', () => {
      const collection1 = ['element1', 'element2', 'element3'];
      const collection2 = ['element4', 'element5'];
      expect(areAllCollectionNotEmpty(collection1, collection2)).toEqual(true);
    });
  });
});
