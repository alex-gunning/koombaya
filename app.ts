import { createHelia } from 'helia'
import { createOrbitDB } from '@orbitdb/core'
import { LevelBlockstore } from 'blockstore-level'
import { LevelDatastore } from 'datastore-level'
import { Libp2pOptions } from './config/libp2p';
import { signMessage } from './helpers/signMessage';
import { verifyMessage } from './helpers/verifyMessage';
import { enrollUser } from './living-tree/enrollUser';

console.log("running");

// Create an IPFS instance.
const blockstore = new LevelBlockstore('./data/ipfs/blocks')
const datastore = new LevelDatastore('./data/ipfs/data')
const ipfs = createHelia({ libp2p: Libp2pOptions, blockstore, datastore })
await ipfs.start()

// The id must be stable across runs: it determines the identity, and therefore the DB address.
const orbitdb = await createOrbitDB({ ipfs, id: 'koombaya', directory: `./data/orbitdb` })

const db = await orbitdb.open('living-tree')

console.log('my-db address', db.address)


// Add some records to the db.
const selfSignedUser = await enrollUser('--REDACTED--')
console.log(`Message is authentic? ${verifyMessage(selfSignedUser)}`)
// await db.add(selfSignedUser);


// Print out the above records.
const records = await db.all()
console.log(records)

// Close your db and stop OrbitDB and IPFS.
await db.close()
await orbitdb.stop()
await ipfs.stop()
