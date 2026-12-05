import { createHelia } from 'helia'
import { createOrbitDB, EventsDatabase } from '@orbitdb/core'
import { LevelBlockstore } from 'blockstore-level'
import { LevelDatastore } from 'datastore-level'
import { Libp2pOptions } from './config/libp2p';
import { enrolUser } from './living-tree/enroll-user';
import { verifyMessage } from './helpers/verify-message';
import { getPrimaryIdentity, stripSshPii } from './helpers/User';
import { ENROL_USER } from './operations/user';
import { ENROL_USER_OPERATION } from './operations/operations';
import { buildLivingTree, LivingTreeLookupMap, LivingTreeNode } from './living-tree/tree';
import { DB } from './database/database-adapter';

const database = DB();
await database.init()

const me = stripSshPii(await getPrimaryIdentity());
const genesisUser = await ENROL_USER(me, me); // self-enrol
const firstUser = await ENROL_USER(me, '--REDACTED--');
console.log(`Message is authentic? ${verifyMessage(genesisUser.enrolee, genesisUser.parentKey)}`)
console.log(`Message is authentic? ${verifyMessage(firstUser.enrolee, firstUser.parentKey)}`)
await database.saveOperation(genesisUser)
await database.saveOperation(firstUser)

const [livingTreeRoot, livingTreeLookupMap]: [LivingTreeNode, LivingTreeLookupMap] | undefined =
  buildLivingTree(await database.loadAll() as ENROL_USER_OPERATION[])!

await database.shutdown()
