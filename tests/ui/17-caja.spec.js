import { expect, test } from '@playwright/test';
import { entrar, sinErrores, vigilar } from './helpers.js';

test('abre caja, registra un gasto y conserva el arqueo al recargar', async ({ page }) => {
  const vigilancia = vigilar(page);
  await entrar(page);
  await page.goto('/caja');

  await page.getByRole('button', { name: 'Abrir caja' }).click();
  const dialogo = page.getByRole('dialog');
  await dialogo.getByLabel(/^Fondo inicial/).fill('150.00');
  await dialogo.getByRole('button', { name: 'Abrir caja' }).click();
  await expect(page.getByText('Jornada abierta')).toBeVisible();

  await page.getByRole('button', { name: 'Gasto', exact: true }).click();
  await expect(dialogo.getByLabel(/^Tipo/)).toHaveValue('EXPENSE');
  await dialogo.getByLabel(/^Importe/).fill('25.00');
  await dialogo.getByLabel(/^Motivo/).fill('Insumos de prueba');
  await dialogo.getByRole('button', { name: 'Registrar movimiento' }).click();
  await expect(page.getByRole('row', { name: /Insumos de prueba/ })).toBeVisible();

  await page.getByRole('button', { name: 'Cerrar caja' }).click();
  await expect(dialogo).toContainText(/Q\s*125\.00/);
  await dialogo.getByLabel(/^Efectivo contado/).fill('125.00');
  await dialogo.getByRole('button', { name: 'Cerrar caja' }).click();
  await expect(page.getByText('La caja está cerrada', { exact: true })).toBeVisible();

  await page.reload();
  const arqueo = page.getByRole('row').filter({ hasText: /Q\s*150\.00/ }).first();
  await expect(arqueo).toContainText(/Q\s*125\.00/);
  await expect(arqueo).toContainText(/Q\s*0\.00/);
  sinErrores(vigilancia, 'caja');
});
