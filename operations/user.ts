import { enrolUser } from "../living-tree/enroll-user";
import { ENROL_USER_OPERATION, Op } from "./operations";

export const ENROL_USER = async (parentKey: string, enroleeKey: string): Promise<ENROL_USER_OPERATION>  => ({
  op: Op.ENROL_USER,
  parentKey: parentKey,
  enrolee: await enrolUser(enroleeKey)
})
