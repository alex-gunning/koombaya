import { getPrimaryIdentity } from "../helpers/User";
import { enrollUser } from "../living-tree/enroll-user";

export const ENROL_USER = (parentKey: string, publicKey: string) => ({
  op: ENROL_USER,
  parentKey,
  user: enrollUser(publicKey)
})
