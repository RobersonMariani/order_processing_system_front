import { test, expect } from '@playwright/test'

/**
 * Full E2E flow test for Order Processing System frontend.
 * Requires: frontend at localhost:5174, backend API running (e.g. localhost:8080)
 */
test.describe('Order Processing System - Full Flow', () => {
  test('complete flow: login -> dashboard -> orders -> create order -> view detail', async ({
    page,
  }) => {
    // Step 1: Navigate to root - should redirect to /login
    await page.goto('/')
    await expect(page).toHaveURL(/\/login/)
    await page.screenshot({ path: 'e2e/screenshots/01-login-page.png' })

    // Step 2: Verify login page renders
    await expect(page.getByRole('heading', { name: 'Entrar' })).toBeVisible()
    await expect(page.getByPlaceholder('seu@email.com')).toBeVisible()
    await expect(page.getByPlaceholder('Digite sua senha')).toBeVisible()

    // Step 3 & 4: Fill login form and submit
    await page.getByPlaceholder('seu@email.com').fill('admin@test.com')
    await page.getByPlaceholder('Digite sua senha').fill('password123')
    await page.getByRole('button', { name: 'Acessar plataforma' }).click()

    // Step 5: Should redirect to dashboard
    await expect(page).toHaveURL(/\/(dashboard)?$/)
    await page.screenshot({ path: 'e2e/screenshots/02-dashboard.png' })

    // Step 6: Click "Pedidos" in sidebar
    await page.getByRole('link', { name: 'Pedidos' }).click()

    // Step 7: Orders list page
    await expect(page).toHaveURL(/\/orders$/)
    await expect(page.getByRole('heading', { name: 'Pedidos' })).toBeVisible()
    await page.screenshot({ path: 'e2e/screenshots/03-orders-list.png' })

    // Step 8: Click "Novo Pedido" button
    await page.getByRole('button', { name: 'Novo Pedido' }).click()

    // Step 9: Fill create order form
    await expect(page).toHaveURL(/\/orders\/criar/)
    await page.getByPlaceholder('Nome do cliente').fill('Teste Browser')
    await page.getByPlaceholder('cliente@email.com').fill('teste@browser.com')
    await page.getByPlaceholder('Nome do item').first().fill('Produto Teste')
    await page.getByPlaceholder('Qtd').first().fill('2')
    await page.getByPlaceholder('Preco').first().fill('150')

    // Step 10: Click "Criar Pedido"
    await page.getByRole('button', { name: 'Criar Pedido' }).click()

    // Step 11: Should redirect to orders list with new order
    await expect(page).toHaveURL(/\/orders$/)
    await expect(page.getByText('Teste Browser')).toBeVisible({ timeout: 10000 })
    await expect(page.getByText('teste@browser.com')).toBeVisible()
    await page.screenshot({ path: 'e2e/screenshots/04-orders-list-with-new-order.png' })

    // Step 12: Click eye icon to view order detail
    const firstOrderRow = page.locator('tr').filter({ hasText: 'Teste Browser' }).first()
    await firstOrderRow.getByRole('button', { name: 'Ver detalhes' }).click()

    // Step 13: Order detail page with pipeline visualizer
    await expect(page).toHaveURL(/\/orders\/\d+/)
    await expect(page.getByText('Pipeline de Processamento')).toBeVisible()
    await expect(page.getByText('Teste Browser')).toBeVisible()
    await expect(page.getByText('Produto Teste')).toBeVisible()
    await page.screenshot({ path: 'e2e/screenshots/05-order-detail-pipeline.png' })
  })
})
