import { z } from 'zod';

const PersonIdSchema = z.string().regex(/^P\d{3}$/);
const DivisionIdSchema = z.string().regex(/^[A-Z]{3}$/);
const ScenarioIdSchema = z.string().regex(/^S\d{3}$/);
const NonEmptyText = z.string().trim().min(1);
const NonEmptyTextList = z.array(NonEmptyText).min(1);

export const PersonSchema = z.strictObject({
  id: PersonIdSchema,
  name: NonEmptyText,
  pronouns: NonEmptyText,
  level: z.enum(['Director', 'Assistant Director/COO', 'Senior Manager', 'Division Head', 'Supervisor']),
  title: NonEmptyText,
  division: NonEmptyText,
  portfolio: NonEmptyText,
  reportsTo: PersonIdSchema.nullable(),
  backupId: PersonIdSchema,
  backupScope: NonEmptyText,
  backupReason: NonEmptyText,
  backupAuthorityLimit: NonEmptyText,
  location: NonEmptyText,
  email: z.email(),
  phoneExtension: z.string().regex(/^x\d{4}$/),
  status: z.enum(['Active', 'Acting', 'Vacant', 'Inactive']).default('Active'),
  avatarSeed: NonEmptyText,
  shortBio: NonEmptyText,
  purpose: NonEmptyText,
  jobSummary: NonEmptyText,
  keyDuties: NonEmptyTextList,
  decisionRights: NonEmptyText,
  approvalLimits: NonEmptyText,
  informationOwned: NonEmptyTextList,
  systems: NonEmptyTextList,
  recurringRhythms: NonEmptyTextList,
  successMeasures: NonEmptyTextList,
  escalationTriggers: NonEmptyTextList,
  keywords: NonEmptyTextList,
  commonQuestions: NonEmptyTextList,
  funFact: NonEmptyText
});

export const DivisionSchema = z.strictObject({
  id: DivisionIdSchema,
  name: NonEmptyText,
  shortName: NonEmptyText,
  mission: NonEmptyText,
  seniorManagerId: PersonIdSchema,
  divisionHeadId: PersonIdSchema,
  supervisorIds: z.array(PersonIdSchema).min(1),
  primaryLocation: NonEmptyText,
  servicePortfolio: NonEmptyTextList,
  systemsOfRecord: NonEmptyTextList,
  coreMeasures: NonEmptyTextList,
  servicePrinciples: NonEmptyTextList,
  standardEscalationPath: z.array(PersonIdSchema).min(1),
  publicContact: z.email(),
  officeHours: NonEmptyText
});

const AuthorityTypeSchema = z.enum([
  'approve', 'authorize', 'inspect', 'recommend', 'assign', 'escalate', 'none'
]);

export const ScenarioSchema = z.strictObject({
  id: ScenarioIdSchema,
  title: NonEmptyText,
  category: DivisionIdSchema,
  division: NonEmptyText,
  situation: NonEmptyText,
  expectedPrimaryOwnerId: PersonIdSchema,
  expectedBackupId: PersonIdSchema,
  supervisorChain: z.array(PersonIdSchema).min(1),
  routingReason: NonEmptyText,
  requiredIntakeFields: NonEmptyTextList,
  cautionAuthorityNote: NonEmptyText,
  expectedFirstResponse: NonEmptyText,
  practicePrompt: NonEmptyText,
  expectedApproverId: PersonIdSchema.nullable().optional(),
  authorityType: AuthorityTypeSchema.optional(),
  authorityReason: NonEmptyText.optional(),
  authorityLimitApplied: NonEmptyText.optional(),
  consultedOwnerIds: z.array(PersonIdSchema).optional(),
  alternativeOwnerIds: z.array(PersonIdSchema).optional(),
  clarifyingFacts: NonEmptyTextList.optional(),
  difficulty: z.enum(['easy', 'medium', 'ambiguous']).optional(),
  sender: NonEmptyText.optional(),
  subject: NonEmptyText.optional(),
  messageBody: NonEmptyText.optional(),
  acknowledgementTarget: NonEmptyText.optional(),
  immediateAction: NonEmptyText.optional(),
  afterHoursRoute: NonEmptyText.optional()
});

export const DatasetSchema = z.strictObject({
  people: z.array(PersonSchema).min(1),
  divisions: z.array(DivisionSchema).min(1),
  scenarios: z.array(ScenarioSchema).min(1)
});

export type Person = z.infer<typeof PersonSchema>;
export type Division = z.infer<typeof DivisionSchema>;
export type Scenario = z.infer<typeof ScenarioSchema>;
export type Dataset = z.infer<typeof DatasetSchema>;
