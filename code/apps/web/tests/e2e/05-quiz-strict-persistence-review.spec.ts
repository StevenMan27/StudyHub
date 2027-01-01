import { expect, test } from '@playwright/test';

test.describe('Quiz Engine: Strict Case-Insensitive 2-Input & Persistence', () => {
  test('CAPS accepted, 1-char typo rejected, keys hidden during play, persisted across reload', async ({ page }) => {
    await page.goto('/quiz?scope=module&course=pbo&level=mudah', { waitUntil: 'networkidle' });

    await page.getByRole('button', { name: /Mulai Kuis Sekarang/i }).click();
    await expect(page).toHaveURL(/\/quiz\/play\//);

    // Keys and explanations must NOT appear during play
    await expect(page.getByText('Kunci Jawaban Baku')).toBeHidden();
    await expect(page.getByText('Mengapa Kunci Jawaban Benar')).toBeHidden();

    // First question in PBO Mudah is pb-m-1 (code_error_2input: line 2, reason uppercase test!)
    const lineInput = page.getByTestId('input-error-line');
    const reasonInput = page.getByTestId('input-error-reason');
    await expect(lineInput).toBeVisible();
    await expect(reasonInput).toBeVisible();

    await lineInput.fill('2');
    await reasonInput.fill('NAMA CLASS TIDAK SAMA DENGAN NAMA FILE');

    // Reload browser (F5) and confirm persistence
    await page.reload({ waitUntil: 'networkidle' });
    await expect(page.getByTestId('input-error-line')).toHaveValue('2');
    await expect(page.getByTestId('input-error-reason')).toHaveValue(
      'NAMA CLASS TIDAK SAMA DENGAN NAMA FILE',
    );

    // Question 2: pb-md-1 (code_fill_blank): test 1-character typo ("ps.setStrng(1, email);")
    await page.getByRole('button', { name: /Soal Berikutnya/i }).click();
    const blankInput = page.getByTestId('input-fill-blank');
    await expect(blankInput).toBeVisible();
    await blankInput.fill('ps.setStrng(1, email);');

    await page.reload({ waitUntil: 'networkidle' });
    await page.getByRole('button', { name: '2', exact: true }).click();
    await expect(page.getByTestId('input-fill-blank')).toHaveValue('ps.setStrng(1, email);');

    // Submit quiz (confirm modal since questions 3-5 are unanswered)
    await page.getByTestId('submit-quiz-btn').click();
    await page.getByRole('button', { name: /Tetap Submit/i }).click();

    await expect(page).toHaveURL(/\/quiz\/review\//);
    await expect(page.getByText('Evaluasi & Pembahasan Lengkap', { exact: true })).toBeVisible();

    // Check 2-input uppercase answer graded CORRECT
    const card1 = page.getByTestId('review-card-pb-m-1');
    await expect(card1).toContainText('Benar');
    await expect(card1).toContainText('NAMA CLASS TIDAK SAMA DENGAN NAMA FILE');

    // Check 1-char typo graded WRONG (no Levenshtein tolerance)
    const card2 = page.getByTestId('review-card-pb-md-1');
    await expect(card2).toContainText('Salah');
    await expect(card2).toContainText('ps.setStrng(1, email);');
    await expect(card2).toContainText('ps.setString(1, email);');
  });
});
