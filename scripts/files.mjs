import { prepareSources, verifySources } from './repository.mjs'
if (process.argv.includes('--refresh')) console.log('Release snapshot', prepareSources())
console.log('Verified publication files', verifySources().length)
