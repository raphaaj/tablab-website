import { Locale } from '@e2e/support/pages';

export interface Section {
  /** What follows `#` in a link to the section. */
  anchor: string;
  name: string;
  /** The start of each explanation and note. */
  explanationStarts: string[];
  /** How the instruction is written: the extended notation, then the short one, if it has both. */
  syntaxes: string[];
}

/** Every section of the page, in order. */
export const SECTIONS: Record<Locale, Section[]> = {
  'pt-BR': [
    {
      anchor: 'introduction',
      name: 'Introdução',
      explanationStarts: [
        'Tablab é uma aplicação web para escrever tablaturas de maneira prática e rápida.',
      ],
      syntaxes: [],
    },
    {
      anchor: 'basic-instruction',
      name: 'Instrução Básica',
      explanationStarts: ['A instrução básica é a instrução base do Tablab.'],
      syntaxes: ['número_da_corda-número_da_casa'],
    },
    {
      anchor: 'basic-instruction-with-technique',
      name: 'Técnicas',
      explanationStarts: [
        'A instrução básica também permite a indicação de eventuais técnicas utilizadas para tocar determinadas notas, como bend, slide, hammer-on, pull-off, dentre outras.',
        'As técnicas indicadas acima não são as únicas suportadas pelo Tablab.',
        'Fique à vontade para utilizar as notações e técnicas',
      ],
      syntaxes: ['número_da_corda-número_da_casa_com_técnica'],
    },
    {
      anchor: 'advanced-instructions',
      name: 'Instruções Avançadas',
      explanationStarts: [
        'Além da instrução básica, o Tablab disponibiliza instruções adicionais',
        'Escrever notas nas tablaturas que não são possíveis apenas com a utilização de instruções básicas;',
        'Maior praticidade e conveniência no processo de escrita das tablaturas;',
        'Formatar e customizar a disposição das notas nas tablaturas;',
        'Demarcar seções nas tablaturas.',
      ],
      syntaxes: [],
    },
    {
      anchor: 'advanced-instruction-merge',
      name: 'Merge',
      explanationStarts: [
        'A instrução merge permite a escrita de múltiplas instruções básicas no mesmo tempo da tablatura',
        'A ordem das instruções básicas na instrução merge não altera o resultado',
      ],
      syntaxes: ['merge { instruções_básicas }', 'm { instruções_básicas }'],
    },
    {
      anchor: 'advanced-instruction-repeat',
      name: 'Repeat',
      explanationStarts: [
        'A instrução repeat permite a escrita de instruções na tablatura de maneira',
      ],
      syntaxes: [
        'repeat ( número_de_repetições ) { instruções_a_repetir }',
        'r ( número_de_repetições ) { instruções_a_repetir }',
      ],
    },
    {
      anchor: 'advanced-instruction-break',
      name: 'Break',
      explanationStarts: ['A instrução break indica o término do bloco atual da tablatura.'],
      syntaxes: ['break', 'b'],
    },
    {
      anchor: 'advanced-instruction-spacing',
      name: 'Spacing',
      explanationStarts: [
        'A instrução spacing permite controlar o espaçamento entre as notas da tablatura.',
        'O valor do espaçamento define a quantidade de caracteres - que serão incluídos',
      ],
      syntaxes: [
        'spacing ( número_de_caracteres_de_espaçamento )',
        's ( número_de_caracteres_de_espaçamento )',
      ],
    },
    {
      anchor: 'advanced-instruction-header',
      name: 'Header',
      explanationStarts: ['A instrução header marca o início de uma seção na tablatura.'],
      syntaxes: ['header ( mensagem_do_cabeçalho )', 'h ( mensagem_do_cabeçalho )'],
    },
    {
      anchor: 'advanced-instruction-footer',
      name: 'Footer',
      explanationStarts: ['A instrução footer marca o término de uma seção na tablatura.'],
      syntaxes: ['footer ( mensagem_do_rodapé )', 'f ( mensagem_do_rodapé )'],
    },
    {
      anchor: 'composing-the-tablature',
      name: 'Compondo a Tablatura',
      explanationStarts: ['Para compor uma tablatura no Tablab, é necessário, primeiramente,'],
      syntaxes: [],
    },
  ],
  'en-US': [
    {
      anchor: 'introduction',
      name: 'Introduction',
      explanationStarts: [
        'Tablab is a web application designed for writing tablatures conveniently and swiftly.',
      ],
      syntaxes: [],
    },
    {
      anchor: 'basic-instruction',
      name: 'Basic Instruction',
      explanationStarts: ['The basic instruction is the base instruction of Tablab.'],
      syntaxes: ['string_number-fret_number'],
    },
    {
      anchor: 'basic-instruction-with-technique',
      name: 'Techniques',
      explanationStarts: [
        'The basic instruction also allows the indication of specific techniques used to play certain notes, such as bend, slide, hammer-on, pull-off, among others.',
        'The techniques listed above are not the only ones supported by Tablab.',
        'Feel free to use the techniques and the technique notations',
      ],
      syntaxes: ['string_number-fret_number_with_technique'],
    },
    {
      anchor: 'advanced-instructions',
      name: 'Advanced Instructions',
      explanationStarts: [
        'In addition to the basic instruction, Tablab provides additional instructions',
        'Writing notes in tablatures that are not possible to write with the basic instruction only;',
        'More practical and convenient tablature writing process;',
        'Formatting and customizing the disposition of notes in the tablature;',
        'Marking header and footer sections in the tablature.',
      ],
      syntaxes: [],
    },
    {
      anchor: 'advanced-instruction-merge',
      name: 'Merge',
      explanationStarts: [
        'The merge instruction allows writing multiple basic instructions at the same tablature time',
        'The order of the basic instructions within the merge instruction does not affect the result',
      ],
      syntaxes: ['merge { basic_instructions }', 'm { basic_instructions }'],
    },
    {
      anchor: 'advanced-instruction-repeat',
      name: 'Repeat',
      explanationStarts: [
        'The repeat instruction allows writing instructions in the tablature repeatedly.',
      ],
      syntaxes: [
        'repeat ( number_of_repetitions ) { instructions_to_repeat }',
        'r ( number_of_repetitions ) { instructions_to_repeat }',
      ],
    },
    {
      anchor: 'advanced-instruction-break',
      name: 'Break',
      explanationStarts: [
        'The break instruction denotes the end of the current block in the tablature.',
      ],
      syntaxes: ['break', 'b'],
    },
    {
      anchor: 'advanced-instruction-spacing',
      name: 'Spacing',
      explanationStarts: [
        'The spacing instruction allows the control of the spacing between notes in the tablature.',
        'The spacing value defines the number of - characters written between notes',
      ],
      syntaxes: ['spacing ( number_of_spacing_characters )', 's ( number_of_spacing_characters )'],
    },
    {
      anchor: 'advanced-instruction-header',
      name: 'Header',
      explanationStarts: [
        'The header instruction marks the beginning of a section in the tablature.',
      ],
      syntaxes: ['header ( header_message )', 'h ( header_message )'],
    },
    {
      anchor: 'advanced-instruction-footer',
      name: 'Footer',
      explanationStarts: ['The footer instruction marks the end of a section in the tablature.'],
      syntaxes: ['footer ( footer_message )', 'f ( footer_message )'],
    },
    {
      anchor: 'composing-the-tablature',
      name: 'Composing the Tablature',
      explanationStarts: [
        'In order to compose a tablature in Tablab, first, it is necessary to identify',
      ],
      syntaxes: [],
    },
  ],
};
