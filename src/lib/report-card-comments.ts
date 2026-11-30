/**
 * Auto-generated report card comments.
 *
 * Rules (from the teacher):
 * - Compare the four skills on the same 0–100 scale the ranking uses:
 *   Reading/Listening = CASAS progress % toward target (capped at 100),
 *   Speaking/Writing = average test %.
 * - Skills with no score are left out.
 * - Weakness = lowest skill, plus any skill within 2 points of it.
 * - Strengths = top two of the remaining skills.
 * - Attendance 60–79% → "could improve"; below 60% → strong warning.
 */

export type SkillName = 'Reading' | 'Listening' | 'Speaking' | 'Writing';

export interface CommentInputs {
  casasReadingProgress: number | null;
  casasListeningProgress: number | null;
  speakingAverage: number | null;
  writingAverage: number | null;
  attendanceAverage: number | null;
}

/** Skills within this many points of the lowest also count as a weakness. */
export const WEAKNESS_TIE_POINTS = 2;

function joinNames(names: string[]): string {
  if (names.length <= 1) return names.join('');
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(', ')}, and ${names[names.length - 1]}`;
}

function scoredSkills(input: CommentInputs): Array<{ name: SkillName; score: number }> {
  const raw: Array<{ name: SkillName; score: number | null }> = [
    { name: 'Reading', score: input.casasReadingProgress },
    { name: 'Listening', score: input.casasListeningProgress },
    { name: 'Speaking', score: input.speakingAverage },
    { name: 'Writing', score: input.writingAverage },
  ];
  return raw
    .filter((s): s is { name: SkillName; score: number } => s.score !== null && Number.isFinite(s.score))
    .map(s => ({ name: s.name, score: Math.round(Math.min(s.score, 100)) }));
}

export function getSkillStrengthsAndWeaknesses(input: CommentInputs): {
  strengths: SkillName[];
  weaknesses: SkillName[];
} {
  const skills = scoredSkills(input);
  // Need at least two skills to say one is stronger than another.
  if (skills.length < 2) return { strengths: [], weaknesses: [] };

  const lowest = Math.min(...skills.map(s => s.score));
  const weaknesses = skills.filter(s => s.score - lowest <= WEAKNESS_TIE_POINTS);
  // All skills at about the same level: no clear weakness or strength.
  if (weaknesses.length === skills.length) return { strengths: [], weaknesses: [] };

  const strengths = skills
    .filter(s => !weaknesses.includes(s))
    .sort((a, b) => b.score - a.score)
    .slice(0, 2);

  return {
    strengths: strengths.map(s => s.name),
    weaknesses: weaknesses.sort((a, b) => a.score - b.score).map(s => s.name),
  };
}

export function generateReportCardComment(input: CommentInputs): string {
  const lines: string[] = [];
  const { strengths, weaknesses } = getSkillStrengthsAndWeaknesses(input);

  if (strengths.length > 0) {
    const label = strengths.length === 1 ? 'Your strength is' : 'Your strengths are';
    lines.push(`${label} ${joinNames(strengths)}. Great job!`);
  }

  if (weaknesses.length > 0) {
    const label = weaknesses.length === 1 ? 'Your weakness is' : 'Your weaknesses are';
    const names = joinNames(weaknesses);
    lines.push(`${label} ${names}. Please focus your effort on doing extra ${names} practice.`);
  }

  const att = input.attendanceAverage;
  if (att !== null && Number.isFinite(att)) {
    const pct = Math.round(att);
    if (pct < 60) {
      lines.push(
        'Your attendance is very low. If it does not improve, you are in danger of being dropped from the class. ' +
          'You cannot improve your English if you do not come to class regularly.',
      );
    } else if (pct < 80) {
      lines.push('Your attendance could improve. Please try to come to class every day.');
    }
  }

  return lines.join('\n');
}
