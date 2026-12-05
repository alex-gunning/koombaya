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

console.log("running");

// Create an IPFS instance.
const blockstore = new LevelBlockstore('./data/ipfs/blocks')
const datastore = new LevelDatastore('./data/ipfs/data')
const ipfs = createHelia({ libp2p: Libp2pOptions, blockstore, datastore })
await ipfs.start()

// The id must be stable across runs: it determines the identity, and therefore the DB address.
const orbitdb = await createOrbitDB({ ipfs, id: 'koombaya', directory: `./data/orbitdb` })

const db = (await orbitdb.open('living-tree')) as EventsDatabase

console.log('my-db address', db.address)
// for await (const entry of db.iterator()) {
//   console.log(entry)
// }

const me = stripSshPii(await getPrimaryIdentity());
const genesisUser = await ENROL_USER(me, me); // self-enrol
const firstUser = await ENROL_USER(me, '--REDACTED--');
console.log(`Message is authentic? ${verifyMessage(genesisUser.enrolee, genesisUser.parentKey)}`)
console.log(`Message is authentic? ${verifyMessage(firstUser.enrolee, firstUser.parentKey)}`)
await db.add(genesisUser)
await db.add(firstUser)

const [livingTreeRoot, livingTreeLookupMap]: [LivingTreeNode, LivingTreeLookupMap] | undefined =
  buildLivingTree(((await db.all()) as { value: ENROL_USER_OPERATION }[]).map(item => item.value))!




// Close your db and stop OrbitDB and IPFS.
await db.close()
await orbitdb.stop()
await ipfs.stop()
