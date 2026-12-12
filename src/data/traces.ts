import type { Loc } from './curriculum'

export type Vars = Record<string, string | number>
export interface Step {
  line: number // ligne active (1-based)
  vars: Vars
  out: string[]
  note: Loc
  hop?: number // réseau : position du paquet
  dir?: 'req' | 'rep'
}
export interface Program {
  id: 'python' | 'java' | 'network'
  file: string
  lang: 'python' | 'java' | 'cli'
  code: string[]
  steps: Step[]
}

const L = (fr: string, en: string): Loc => ({ fr, en })

function pythonLoop(): Step[] {
  const steps: Step[] = []
  const out: string[] = []
  let total = 0
  steps.push({ line: 1, vars: { total: 0 }, out: [], note: L('total démarre à 0.', 'total starts at 0.') })
  for (let i = 0; i < 5; i++) {
    steps.push({
      line: 2,
      vars: { total, i },
      out: [...out],
      note: L(`i prend la valeur ${i} (tour ${i + 1} sur 5).`, `i takes the value ${i} (iteration ${i + 1} of 5).`),
    })
    total += i
    steps.push({ line: 3, vars: { total, i }, out: [...out], note: L(`total devient ${total}.`, `total becomes ${total}.`) })
    out.push(String(i))
    steps.push({ line: 4, vars: { total, i }, out: [...out], note: L(`print affiche ${i}.`, `print shows ${i}.`) })
  }
  return steps
}

function javaCounter(): Step[] {
  const steps: Step[] = []
  let count = 0
  steps.push({
    line: 5,
    vars: { 'c.count': 0 },
    out: [],
    note: L('new Compteur() crée l’objet : count vaut 0.', 'new Compteur() creates the object: count is 0.'),
  })
  for (const callLine of [6, 7, 8]) {
    steps.push({
      line: callLine,
      vars: { 'c.count': count },
      out: [],
      note: L('Appel de c.increment().', 'Calling c.increment().'),
    })
    count++
    steps.push({
      line: 3,
      vars: { 'c.count': count },
      out: [],
      note: L(`count++ : count passe à ${count}.`, `count++: count becomes ${count}.`),
    })
  }
  return steps
}

function networkPing(): Step[] {
  const reply = 'Reply from 10.0.0.20: bytes=32 time=2ms TTL=127'
  const mk = (hop: number, dir: 'req' | 'rep', ttl: number, note: Loc, out: string[] = []): Step => ({
    line: 1,
    vars: { type: dir === 'req' ? 'Echo Request' : 'Echo Reply', ttl },
    out,
    note,
    hop,
    dir,
  })
  return [
    mk(0, 'req', 128, L('PC-A envoie un Echo Request vers 10.0.0.20, qui est dans un autre réseau : le paquet part vers la passerelle.', 'PC-A sends an Echo Request to 10.0.0.20, which is on another network: the packet goes to the gateway.')),
    mk(1, 'req', 128, L('Le switch relaie la trame d’après sa table d’adresses MAC.', 'The switch forwards the frame using its MAC address table.')),
    mk(2, 'req', 127, L('Le routeur retire 1 au TTL et choisit la route vers 10.0.0.0/24.', 'The router subtracts 1 from the TTL and picks the route to 10.0.0.0/24.')),
    mk(3, 'req', 127, L('PC-B reçoit la requête.', 'PC-B receives the request.')),
    mk(3, 'rep', 128, L('PC-B répond avec un Echo Reply (nouveau TTL de départ : 128).', 'PC-B answers with an Echo Reply (new starting TTL: 128).')),
    mk(2, 'rep', 127, L('Le routeur renvoie la réponse et retire 1 au TTL.', 'The router sends the reply back and subtracts 1 from the TTL.')),
    mk(1, 'rep', 127, L('Le switch relaie la réponse.', 'The switch relays the reply.')),
    mk(0, 'rep', 127, L('PC-A reçoit la réponse : le ping a réussi.', 'PC-A receives the reply: the ping succeeded.'), [reply]),
  ]
}

export const PROGRAMS: Record<Program['id'], Program> = {
  python: {
    id: 'python',
    file: 'boucle.py',
    lang: 'python',
    code: ['total = 0', 'for i in range(5):', '    total = total + i', '    print(i)'],
    steps: pythonLoop(),
  },
  java: {
    id: 'java',
    file: 'Compteur.java',
    lang: 'java',
    code: [
      'class Compteur {',
      '    int count = 0;',
      '    void increment() { count++; }',
      '}',
      'Compteur c = new Compteur();',
      'c.increment();',
      'c.increment();',
      'c.increment();',
    ],
    steps: javaCounter(),
  },
  network: {
    id: 'network',
    file: 'PC-A',
    lang: 'cli',
    code: ['PC-A> ping 10.0.0.20'],
    steps: networkPing(),
  },
}
