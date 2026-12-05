import { ENROL_USER_OPERATION, OPERATION } from "../operations/operations";

export type LivingTreeNode = {
  publicKey: string;
  children: LivingTreeNode[];
  parent: LivingTreeNode | undefined;
}

export type LivingTreeLookupMap = Map<string, LivingTreeNode>;

export const buildLivingTree = (list: ENROL_USER_OPERATION[]): [LivingTreeNode, LivingTreeLookupMap] | undefined => {
  if(list.length === 0) {
    return undefined
  }

  const headOp = list[0] as ENROL_USER_OPERATION; // It's expected that the first item will the genesis user.
  const root: LivingTreeNode = {
    publicKey: JSON.parse(headOp.enrolee.message).publicKey,
    children: [],
    parent: undefined
  };
  const lookupMap: LivingTreeLookupMap = new Map(); // Keep a map for fast lookups.
  lookupMap.set(root.publicKey, root);

  let i = 1;
  while(i < list.length) {
    const op: ENROL_USER_OPERATION = list[i];
    const parentNode: LivingTreeNode | undefined = lookupMap.get(op.parentKey)
    if(!parentNode) {
      throw Error(`Living tree '${JSON.parse(op.enrolee.message).publicKey}' does not have a parent`)
    }

    const newNode: LivingTreeNode = {
      publicKey: JSON.parse(op.enrolee.message).publicKey,
      children: [],
      parent: parentNode
    }
    parentNode.children.push(newNode);
    lookupMap.set(newNode.publicKey, newNode)

    i++;
  }

  return [root, lookupMap];
}
