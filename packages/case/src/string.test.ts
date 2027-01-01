import { describe, it, expect, test } from 'vitest'
import './index.js'

describe('String Helpers', () => {
  describe('pluralize', () => {
    const testPlural = (input: string, count: number, expectation: string) => it(`outputs ${expectation} for ${count} ${input}`, () => expect(input.pluralize(count)).toEqual(expectation))
    testPlural('table', 2, 'tables')
    testPlural('dude', 0, 'dudes')
  })

  describe('singularize', () => {
    it('singularizes tables', () => expect('tables'.singularize()).toEqual('table'))
  })

  describe('camelize', () => {
    const testCamelize = (input: string, expectation: string, type?: 'upper' | 'lower') => it(`camelizes ${input} to ${expectation}`, () => expect(input.camelize(type)).toEqual(expectation))
    testCamelize('product', 'Product')
    testCamelize('admin_user', 'AdminUser')
    testCamelize('visual_effect', 'visualEffect', 'lower')
  })

  describe('underscore', () => {
    it('underscore product', () => expect('Product'.underscore()).toEqual('product'))
    it('underscore AdminUser', () => expect('AdminUser'.underscore()).toEqual('admin_user'))
  })

  describe('titleize', () => {
    it('titleize alice in wonderland', () => expect('alice in wonderland'.titleize()).toEqual('Alice In Wonderland'))
    it('titleize fermat\'s enigma', () => expect("fermat's enigma".titleize()).toEqual("Fermat's Enigma"))
  })

  describe('dasherize', () => {
    it('dasherize name', () => expect('name'.dasherize()).toEqual('name'))
    it('dasherize contact_data', () => expect('contact_data'.dasherize()).toEqual('contact-data'))
  })

  describe('parameterize', () => {
    const testParameterize = (input: string, expectation: string) => test(`it parameterizes "${input}" into "${expectation}"`, () => expect(input.parameterize()).toEqual(expectation))
    testParameterize('John Smith', 'john-smith')
    testParameterize('Kurt Gödel', 'kurt-godel')
    it('parameterize with preserved case', () => expect('Kurt Gödel'.parameterize({ preserveCase: true })).toEqual('Kurt-Godel'))
    it('parameterize with separator', () => expect('Kurt Gödel'.parameterize({ separator: '_' })).toEqual('kurt_godel'))
  })

  describe('humanize', () => {
    const testHumanize = (input: string, expectation: string, type?: boolean) => it(`foreign_keys ${input} to ${expectation}`, () => expect(input.humanize(type)).toEqual(expectation))
    testHumanize('name', 'Name')
    testHumanize('author_id', 'Author')
    testHumanize('author_id', 'author', false)
    testHumanize('comments_count', 'Comments count')
    testHumanize('_id', 'Id')
  })

  describe('tableize', () => {
    const testTableize = (input: string, expectation: string) => it(`tableizes ${input} to ${expectation}`, () => expect(input.tableize()).toEqual(expectation))
    testTableize('Person', 'people')
    testTableize('Invoice', 'invoices')
    testTableize('InvoiceLine', 'invoice_lines')
  })

  describe('foreignKey', () => {
    const testCamelize = (input: string, expectation: string, type?: boolean) => it(`foreign_keys ${input} to ${expectation}`, () => expect(input.foreignKey(type)).toEqual(expectation))
    testCamelize('User', 'user_id')
    testCamelize('InvoiceLine', 'invoice_line_id')
    testCamelize('Session', 'sessionid', false)
  })

  describe('capitalize', () => {
    const testCapitalize = (input: string, expectation: string) => it(`capitalizes ${input} to ${expectation}`, () => expect(input.capitalize()).toEqual(expectation))
    testCapitalize('person', 'Person')
    testCapitalize('invoice', 'Invoice')
    testCapitalize('a sentence', 'A Sentence')
  })

  describe('headerize', () => {
    const testHeaderize = (input: string, expectation: string) => it(`headerizes ${input} to ${expectation}`, () => expect(input.headerize()).toEqual(expectation))
    testHeaderize('person', 'Person')
    testHeaderize('ApiToken', 'Api-Token')
    testHeaderize('UserAgent', 'User-Agent')
  })

  describe('transliterates', () => {
    it('transliterates 你好, world!', () => expect('你好, world!'.transliterate()).toEqual('??, world!'))
  })
  describe('slugify', () => {
    it('slugify 你好, world!', () => expect('你好, world!'.slugify()).toEqual('world'))
  })
})

it('uses the Rails English irregular, uncountable and suffix rules', () => {
  const pairs = {
    quiz: 'quizzes', ox: 'oxen', mouse: 'mice', louse: 'lice', matrix: 'matrices', vertex: 'vertices',
    index: 'indices', box: 'boxes', church: 'churches', glass: 'glasses', wish: 'wishes', city: 'cities',
    soliloquy: 'soliloquies', boy: 'boys', hive: 'hives', wife: 'wives', leaf: 'leafs', wolf: 'wolves',
    analysis: 'analyses', crisis: 'crises', diagnosis: 'diagnoses', parenthesis: 'parentheses',
    prognosis: 'prognoses', synopsis: 'synopses', thesis: 'theses', basis: 'bases',
    datum: 'data', stadium: 'stadia', buffalo: 'buffaloes', tomato: 'tomatoes', bus: 'buses',
    alias: 'aliases', status: 'statuses', octopus: 'octopi', virus: 'viri', axis: 'axes', testis: 'testes',
    database: 'databases', shoe: 'shoes', movie: 'movies', motive: 'motives', news: 'news',
    person: 'people', Man: 'Men', woman: 'women', child: 'children', sex: 'sexes', move: 'moves', zombie: 'zombies',
  }
  for (const [one, many] of Object.entries(pairs)) {
    expect(one.pluralize()).toBe(many)
    expect(many.pluralize()).toBe(many)
    expect(many.singularize()).toBe(one)
    expect(many.pluralize(1)).toBe(many)
  }
  for (const word of ['', 'equipment', 'information', 'rice', 'money', 'species', 'series', 'fish', 'sheep', 'jeans', 'police', 'red Fish']) {
    expect(word.pluralize()).toBe(word)
    expect(word.singularize()).toBe(word)
  }
  expect('class'.singularize()).toBe('class')
  expect('redfish'.pluralize()).toBe('redfishes')
})
it('handles namespaces, acronyms, case and table schemas', () => {
  expect('admin/user_profile'.camelcase()).toBe('Admin::UserProfile')
  expect('ActiveModel::HTTP2Client'.underscore()).toBe('active_model/http2_client')
  expect('A::B::Thing'.demodulize()).toBe('Thing')
  expect('A::B::Thing'.deconstantize()).toBe('A::B')
  expect('User'.deconstantize()).toBe('')
  expect('API::UserGroup'.foreignKey()).toBe('user_group_id')
  expect('public.invoice_lines'.classify()).toBe('InvoiceLine')
  expect('people'.classify()).toBe('Person')
  expect('admin/user'.tableize()).toBe('admin/users')
  expect('iPhone'.upcaseFirst()).toBe('IPhone')
  expect('IO'.downcaseFirst()).toBe('iO')
  expect('admin_user_id'.titlecase({keepIdSuffix: true})).toBe('Admin User Id')
  expect('admin_user_id'.titleize()).toBe('Admin User')
  expect('author_id'.humanize({capitalize: false, keepIdSuffix: true})).toBe('author id')
  expect('author_id_number'.humanize()).toBe('Author id number')
  expect('A_B_C'.dasherize()).toBe('A-B-C')
  expect('some-long-name'.underscore()).toBe('some_long_name')
  expect('--Kurt   Gödel--and Co!'.parameterize()).toBe('kurt-godel-and-co')
  expect('a_B # c d'.parameterize({separator: ''})).toBe('a_bcd')
  expect('  a!b c...'.parameterize({separator: '$&'})).toBe('a$&b$&c')
})
it('looks up own constants only in a supplied namespace', () => {
  const root = { A: { B: 42, C: null }, D: Date, lower: 0 }
  expect('::A::B'.constantize(root)).toBe(42)
  expect('A::C'.safeConstantize(root)).toBeNull()
  expect('D'.constantize(root)).toBe(Date)
  for (const path of ['Missing', 'A::C::Foo', 'A::B::X', 'lower', 'constructor', 'B::', 'Date']) {
    expect(path.safeConstantize(root)).toBeUndefined()
  }
  expect(() => 'X'.constantize(root)).toThrow('Unknown constant: X')
})

it('applies suffixes only to the end of a compound word', () => {
  for (const word of ['ox','mice','mouse','matrix','wife','analysis','datum','octopus','octopi','axis',
    'quizzes','databases','matrices','indices','statuses','axes','shoes','crises','buses','boxes','tomatoes',
    'movies','series','wolves','cities','wives','motives','hives','analyses','diagnoses','news','glass','fish']) {
    const compound = word + 'case'
    expect(compound.pluralize()).toBe(compound + 's')
    expect(compound.singularize()).toBe(compound)
  }
  expect('oxen'.pluralize()).toBe('oxen')
  expect('dormouse'.pluralize()).toBe('dormouses')
  expect('lice'.pluralize()).toBe('lice')
  expect('lice'.singularize()).toBe('louse')
  expect('slice'.pluralize()).toBe('slices')
  expect('slice'.singularize()).toBe('slice')
  expect('foxen'.singularize()).toBe('foxen')
  expect('coaxes'.singularize()).toBe('coax')
  expect('praxis'.pluralize()).toBe('praxis')
  expect('taxes'.singularize()).toBe('tax')
  expect('bus'.singularize()).toBe('bus')
  expect('status'.singularize()).toBe('status')
  expect('docuseries'.singularize()).toBe('docuseries')
})
it('handles mixed case, literal separators and namespace boundary cases', () => {
  expect('a_bCD'.camelize()).toBe('ABcd')
  expect('Numbers2IDs'.underscore()).toBe('numbers2_i_ds')
  expect('HTMLParser'.underscore()).toBe('html_parser')
  expect('a ID'.humanize()).toBe('A id')
  expect('a id'.humanize()).toBe('A id')
  expect('a_id_b_id'.humanize()).toBe('A id b')
  expect('A  B'.parameterize({separator: 'xx'})).toBe('axxb')
  expect('::Admin::Thing'.safeConstantize({ Admin: { Thing: 'ok' } })).toBe('ok')
  expect('A::B'.constantize({ A: Object.assign(() => 1, { B: 0 }) })).toBe(0)
  expect('A!'.safeConstantize({ 'A!': 1 })).toBeUndefined()
  expect('aB'.safeConstantize({ aB: 1 })).toBeUndefined()
  expect('A'.safeConstantize(new (class { get A() { return 1 } })())).toBeUndefined()
})

it('normalizes decomposed marks and matches English I18n approximations', () => {
  expect('E\u0301cole Øresund Straße cœur'.transliterate()).toBe('Ecole Oresund Strasse coeur')
  expect('ÆÐ×ØÞßẞæðøþĐđĦħıĲĳĸĿŀŁłŉŊŋŒœŦŧ'.transliterate()).toBe("AEDxOThssSSaedothDdHhiIJijkLlLl'nNGngOEoeTt")
  expect('Àž÷ſ🍎你好'.transliterate('_')).toBe('Az_____')
  expect('你好, world!'.parameterize()).toBe('world')
  expect('  a__b - c!'.slugify()).toBe('a__b-c')
})

it('follows the inflector capitalization rules for accented words', () => {
  expect('çafé'.camelize()).toBe('çafé')
  expect('an_Ümlaut'.underscore()).toBe('an_Ümlaut')
  expect('Málaga y café'.titleize()).toBe('Málaga Y Café')
  expect('æ Ħ × œ'.titleize()).toBe('Æ Ħ × Œ')
})
