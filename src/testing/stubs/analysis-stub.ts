import { AnalysisCategory } from '../../app/core/model/analysis/analysis-category';
import { Statistics } from '../../app/core/model/analysis/statistics';
import { AnalysisStatistics } from '../../app/core/model/analysis/analysis-statistics';

const requirementsStatistics: Statistics[] = [
  new Statistics(
    '6237-testsenolysRELATOR_CODE',
    '6237-testsenolysRELATOR_CODE', // Exemple de com3tIdentifier (assurez-vous d'ajuster cette valeur)
    AnalysisCategory.REQUIREMENT_STATISTICS,
    'Missing',
    'RELATOR_CODE',
    '16480',
    'info',
    ''
  ),
  new Statistics(
    '6237-testsenolysPUBLICATION_DATE',
    '6237-testsenolysPUBLICATION_DATE', // Exemple de com3tIdentifier (assurez-vous d'ajuster cette valeur)
    AnalysisCategory.REQUIREMENT_STATISTICS,
    'Missing',
    'PUBLICATION_DATE',
    '39856',
    'info',
    ''
  ),
  new Statistics(
    '6237-testsenolysRECORD_ID',
    '6237-testsenolysRECORD_ID', // Exemple de com3tIdentifier (assurez-vous d'ajuster cette valeur)
    AnalysisCategory.REQUIREMENT_STATISTICS,
    'Missing',
    'RECORD_ID',
    '864',
    'info',
    'Main identifier of the resource (e.g., ISBN)'
  ),
  new Statistics(
    '6237-testsenolysAUTHORITY_RESPONSABILITY',
    '6237-testsenolysAUTHORITY_RESPONSABILITY', // Exemple de com3tIdentifier (assurez-vous d'ajuster cette valeur)
    AnalysisCategory.REQUIREMENT_STATISTICS,
    'Missing',
    'AUTHORITY_RESPONSABILITY',
    '16480',
    'info',
    ''
  )
];
const patternStatisticsArray: Statistics[] = [
  new Statistics(
    '6237-testsenolysAdaptation  - RelatorCodeAdapter',
    '6237-testsenolysAdaptation  - RelatorCodeAdapter',
    AnalysisCategory.PATTERN_STATISTICS,
    'Pattern',
    'Adaptation  - RelatorCodeAdapter',
    '62',
    'info',
    ''
  ),
  new Statistics(
    '6237-testsenolysAugmentation - RelatorCodeAuthorOfIntroduction',
    '6237-testsenolysAugmentation - RelatorCodeAuthorOfIntroduction',
    AnalysisCategory.PATTERN_STATISTICS,
    'Pattern',
    'Augmentation - RelatorCodeAuthorOfIntroduction',
    '6560',
    'info',
    ''
  ),
  new Statistics(
    '6237-testsenolysTranslation - VariantTitles',
    '6237-testsenolysTranslation - VariantTitles',
    AnalysisCategory.PATTERN_STATISTICS,
    'Pattern',
    'Translation - VariantTitles',
    '689',
    'info',
    "Presence of a different title in the variant title's field"
  ),
  new Statistics(
    '6237-testsenolysAugmentation - RelatorCodeCommentatorOfText',
    '6237-testsenolysAugmentation - RelatorCodeCommentatorOfText',
    AnalysisCategory.PATTERN_STATISTICS,
    'Pattern',
    'Augmentation - RelatorCodeCommentatorOfText',
    '59',
    'info',
    ''
  ),
  new Statistics(
    '6237-testsenolysTranslation - LinkedEntry',
    '6237-testsenolysTranslation - LinkedEntry',
    AnalysisCategory.PATTERN_STATISTICS,
    'Pattern',
    'Translation - LinkedEntry',
    '8587',
    'info',
    'Presence of the Linked Entry field for Translation'
  ),
  new Statistics(
    '6237-testsenolysAugmentation - RelatorCodeAnnotator',
    '6237-testsenolysAugmentation - RelatorCodeAnnotator',
    AnalysisCategory.PATTERN_STATISTICS,
    'Pattern',
    'Augmentation - RelatorCodeAnnotator',
    '7',
    'info',
    ''
  ),
  new Statistics(
    '6237-testsenolysAdaptation  - RelatorCodeAntecedent',
    '6237-testsenolysAdaptation  - RelatorCodeAntecedent',
    AnalysisCategory.PATTERN_STATISTICS,
    'Pattern',
    'Adaptation  - RelatorCodeAntecedent',
    '45',
    'info',
    ''
  ),
  new Statistics(
    '6237-testsenolysTranslation - ISBDParallelTitles',
    '6237-testsenolysTranslation - ISBDParallelTitles',
    AnalysisCategory.PATTERN_STATISTICS,
    'Pattern',
    'Translation - ISBDParallelTitles',
    '2',
    'info',
    'Detection of ISBD translation pattern using the equal sign for two titles'
  ),
  new Statistics(
    '6237-testsenolysAugmentation - RelatorCodeAuthorOfAfterword',
    '6237-testsenolysAugmentation - RelatorCodeAuthorOfAfterword',
    AnalysisCategory.PATTERN_STATISTICS,
    'Pattern',
    'Augmentation - RelatorCodeAuthorOfAfterword',
    '171',
    'info',
    ''
  ),
  new Statistics(
    '6237-testsenolysTranslation - RelatorCodeTranslator',
    '6237-testsenolysTranslation - RelatorCodeTranslator',
    AnalysisCategory.PATTERN_STATISTICS,
    'Pattern',
    'Translation - RelatorCodeTranslator',
    '1144',
    'info',
    'Presence of a contributor with relator code Translator'
  ),
  new Statistics(
    '6237-testsenolysAugmentation - RelatorCodeIllustrator',
    '6237-testsenolysAugmentation - RelatorCodeIllustrator',
    AnalysisCategory.PATTERN_STATISTICS,
    'Pattern',
    'Augmentation - RelatorCodeIllustrator',
    '720',
    'info',
    ''
  ),
  new Statistics(
    '6237-testsenolysTranslation - DifferentLanguages',
    '6237-testsenolysTranslation - DifferentLanguages',
    AnalysisCategory.PATTERN_STATISTICS,
    'Pattern',
    'Translation - DifferentLanguages',
    '1545',
    'info',
    'The language of the resource is different than the original language'
  ),
  new Statistics(
    '6237-testsenolysAugmentation - RelatorCodeCommentator',
    '6237-testsenolysAugmentation - RelatorCodeCommentator',
    AnalysisCategory.PATTERN_STATISTICS,
    'Pattern',
    'Augmentation - RelatorCodeCommentator',
    '3',
    'info',
    ''
  ),
  new Statistics(
    '6237-testsenolysAugmentation - RelatorCodeDedicator',
    '6237-testsenolysAugmentation - RelatorCodeDedicator',
    AnalysisCategory.PATTERN_STATISTICS,
    'Pattern',
    'Augmentation - RelatorCodeDedicator',
    '1',
    'info',
    ''
  )
];
const metadataStatisticsArray: Statistics[] = [
  new Statistics(
    '6237-testsenolysNumber of analyzed records',
    '6237-testsenolysNumber of analyzed records',
    AnalysisCategory.METADATA_STATISTICS,
    'Composition',
    'Number of analyzed records',
    '77670',
    'info',
    ''
  ),
  new Statistics(
    '6237-testsenolysNumber of unique field',
    '6237-testsenolysNumber of unique field',
    AnalysisCategory.METADATA_STATISTICS,
    'Composition',
    'Number of unique field',
    '258',
    'info',
    'Total of unique fields in the catalog'
  ),
  new Statistics(
    '6237-testsenolysNumber of recognized fields',
    '6237-testsenolysNumber of recognized fields',
    AnalysisCategory.METADATA_STATISTICS,
    'Metadata',
    'Number of recognized fields',
    '258',
    'info',
    'Total of fields for which the metadata is handled by the system'
  ),
  new Statistics(
    '6237-testsenolysNumber of unmapped fields',
    '6237-testsenolysNumber of unmapped fields',
    AnalysisCategory.METADATA_STATISTICS,
    'Metadata',
    'Number of unmapped fields',
    '180',
    'error',
    'Total of fields where the system not already has a related migration rule'
  ),
  new Statistics(
    '6237-testsenolysNumber of unknown fields',
    '6237-testsenolysNumber of unknown fields',
    AnalysisCategory.METADATA_STATISTICS,
    'Metadata',
    'Number of unknown fields',
    '463',
    'error',
    'These fields are not yet handled by the tool and will not be considered in the migration. More information in the field report These fields are not yet handled by the tool and will not be considered in the migration. More information in the field report These fields are not yet handled by the tool and will not be considered in the migration. More information in the field report'
  )
];
export const AnalysisStatisticsStub = new AnalysisStatistics(
  metadataStatisticsArray,
  patternStatisticsArray,
  requirementsStatistics
);
