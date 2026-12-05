import type { SignedMessage } from "../helpers/sign-message";

export enum Op {
  ENROL_USER = "ENROL_USER",
  UNENROL_USER = "UNENROL_USER"
}

export interface ENROL_USER_OPERATION {
  op: Op.ENROL_USER;
  parentKey: string;
  enrolee: SignedMessage;
}

export interface UNENROL_USER_OPERATION {
  op: Op.UNENROL_USER;
}

export type OPERATION = ENROL_USER_OPERATION | UNENROL_USER_OPERATION
