import { ITreeNode } from '../../shared/components/interface/tree-node.interface';

/**
 * Finds all parents of target Node in the given tree
 *
 * Returns an empty array if no nodes were found
 * @param tree the tree / partial tree to search
 * @param targetNode the node we want the parents from
 */
export const findParents = (
  tree: ITreeNode[] | undefined,
  targetNode: ITreeNode | undefined
): ITreeNode[] =>
  targetNode
    ? (tree ?? []).reduce((memo, node) => {
        if (node.children?.includes(targetNode)) {
          memo.push(node);
        } else {
          const parents: ITreeNode[] = findParents(node.children, targetNode);
          if (parents.length) {
            memo.push(node, ...parents);
          }
        }
        return memo;
      }, [] as ITreeNode[])
    : [];

/**
 * Finds the first element in tree that matches the predicate
 *
 * @param tree the root elements of the tree
 * @param predicate the predicate to test against
 */
export const findFirstInTree = <T extends ITreeNode>(
  tree: T[] | undefined,
  predicate: (node: T) => boolean
): T | undefined =>
  (tree ?? []).reduce((memo: T | undefined, currentValue: T) => {
    if (memo) {
      // If value was already found, leave
      return memo;
    }
    return predicate(currentValue)
      ? currentValue
      : findFirstInTree<T>(currentValue?.children as T[], predicate);
  }, undefined);

/**
 * Safely find first element in array
 * Will return undefined if the collection is undefined or empty
 * if predicate is not defined, return the first element in the collection
 *
 * @param collection the array
 * @param predicate the predicate to find the element
 */
export const findFirst = <T>(collection?: T[], predicate?: (item: T) => boolean): T | undefined => {
  if (!collection?.length) {
    return undefined;
  }
  return predicate ? collection.find(predicate) : collection[0];
};

export const areAllCollectionNotEmpty = <T>(...collections: (T[] | undefined)[]): boolean =>
  !!collections && collections.every(isCollectionPopulated);

export const isOneCollectionNotEmpty = <T>(...collections: (T[] | undefined)[]): boolean =>
  !!collections && collections.some(isCollectionPopulated);

export const isCollectionPopulated = <T>(collection?: T[]): collection is T[] =>
  safeSize(collection) > 0;

export const safeSize = <T>(collection?: T[]): number => (collection ? collection.length : 0);
