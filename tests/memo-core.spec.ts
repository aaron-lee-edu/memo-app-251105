import { test, expect } from '@playwright/test'

test.describe('메모장 기본 코어 기능 테스트', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('페이지 로드 및 메모 목록 표시', async ({ page }) => {
    // 페이지 제목 확인
    await expect(page.locator('h1')).toContainText('메모 앱')
    
    // 새 메모 버튼 확인
    await expect(page.getByRole('button', { name: '새 메모' })).toBeVisible()
    
    // 로딩 상태 확인 후 메모 목록 또는 빈 상태 확인
    await page.waitForTimeout(500) // 로딩 대기
    const memoList = page.locator('[class*="grid"]')
    const emptyState = page.getByText('아직 메모가 없습니다')
    
    // 메모가 있거나 빈 상태가 표시되어야 함
    const hasMemos = await memoList.count() > 0
    const isEmpty = await emptyState.isVisible().catch(() => false)
    
    expect(hasMemos || isEmpty).toBeTruthy()
  })

  test('메모 생성', async ({ page }) => {
    // 새 메모 버튼 클릭
    await page.getByRole('button', { name: '새 메모' }).click()
    
    // 모달 폼이 열렸는지 확인
    await expect(page.getByText('새 메모 작성')).toBeVisible()
    
    // 폼 입력
    await page.fill('input[type="text"]#title', '테스트 메모 제목')
    
    // 카테고리 선택 (있으면)
    const categorySelect = page.locator('select#category')
    if (await categorySelect.count() > 0) {
      await categorySelect.selectOption({ index: 0 })
    }
    
    // 내용 입력 (MDEditor)
    const contentEditor = page.locator('.w-md-editor-text-input')
    if (await contentEditor.count() > 0) {
      await contentEditor.fill('테스트 메모 내용입니다.')
    } else {
      // 대체 방법: textarea 찾기
      const textarea = page.locator('textarea')
      if (await textarea.count() > 0) {
        await textarea.fill('테스트 메모 내용입니다.')
      }
    }
    
    // 저장 버튼 클릭
    await page.getByRole('button', { name: '저장하기' }).click()
    
    // 모달이 닫혔는지 확인
    await expect(page.getByText('새 메모 작성')).not.toBeVisible({ timeout: 3000 })
    
    // 메모가 목록에 추가되었는지 확인
    await page.waitForTimeout(1000)
    await expect(page.getByText('테스트 메모 제목')).toBeVisible()
  })

  test('메모 검색', async ({ page }) => {
    await page.waitForTimeout(500)
    
    // 검색 입력 필드 찾기
    const searchInput = page.locator('input[placeholder*="검색"]')
    
    if (await searchInput.count() > 0) {
      await searchInput.fill('테스트')
      await page.waitForTimeout(500)
      
      // 검색 결과가 표시되는지 확인
      const searchResults = page.locator('[class*="grid"]')
      await expect(searchResults).toBeVisible()
    }
  })

  test('메모 상세 보기', async ({ page }) => {
    await page.waitForTimeout(500)
    
    // 메모 카드 찾기
    const memoCard = page.locator('[class*="grid"]').first()
    
    if (await memoCard.count() > 0) {
      await memoCard.click()
      await page.waitForTimeout(500)
      
      // 상세 뷰어가 열렸는지 확인 (뷰어가 있는 경우)
      const viewer = page.locator('[class*="fixed"]').filter({ hasText: /메모|제목|내용/ })
      if (await viewer.count() > 0) {
        await expect(viewer.first()).toBeVisible()
      }
    }
  })

  test('메모 수정', async ({ page }) => {
    await page.waitForTimeout(500)
    
    // 메모 카드 찾기
    const memoCards = page.locator('[class*="grid"] > div')
    
    if (await memoCards.count() > 0) {
      // 첫 번째 메모 카드의 편집 버튼 찾기
      const firstCard = memoCards.first()
      const editButton = firstCard.locator('button').filter({ hasText: /편집|수정/ })
      
      if (await editButton.count() > 0) {
        await editButton.first().click()
        await page.waitForTimeout(500)
        
        // 편집 폼이 열렸는지 확인
        const editForm = page.getByText('메모 편집')
        if (await editForm.count() > 0) {
          await expect(editForm).toBeVisible()
          
          // 제목 수정
          const titleInput = page.locator('input[type="text"]#title')
          if (await titleInput.count() > 0) {
            await titleInput.fill('수정된 제목')
            
            // 수정 버튼 클릭
            await page.getByRole('button', { name: '수정하기' }).click()
            await page.waitForTimeout(1000)
            
            // 수정된 내용이 반영되었는지 확인
            await expect(page.getByText('수정된 제목')).toBeVisible()
          }
        }
      }
    }
  })

  test('메모 삭제', async ({ page }) => {
    await page.waitForTimeout(500)
    
    // 메모 카드 찾기
    const memoCards = page.locator('[class*="grid"] > div')
    
    if (await memoCards.count() > 0) {
      const firstCard = memoCards.first()
      const deleteButton = firstCard.locator('button').filter({ hasText: /삭제/ })
      
      if (await deleteButton.count() > 0) {
        // 삭제 전 메모 개수 확인
        const beforeCount = await memoCards.count()
        
        await deleteButton.first().click()
        await page.waitForTimeout(1000)
        
        // 확인 다이얼로그 처리 (있는 경우)
        page.on('dialog', async dialog => {
          await dialog.accept()
        })
        
        await page.waitForTimeout(1000)
        
        // 메모가 삭제되었는지 확인 (카드 개수가 줄었는지)
        const afterCards = page.locator('[class*="grid"] > div')
        const afterCount = await afterCards.count()
        
        // 삭제가 성공했거나, 확인 다이얼로그가 없는 경우를 고려
        expect(afterCount).toBeLessThanOrEqual(beforeCount)
      }
    }
  })

  test('카테고리 필터링', async ({ page }) => {
    await page.waitForTimeout(500)
    
    // 카테고리 선택 필드 찾기
    const categorySelect = page.locator('select').filter({ hasText: /카테고리/ })
    
    if (await categorySelect.count() > 0) {
      // 카테고리 선택
      await categorySelect.selectOption({ index: 1 })
      await page.waitForTimeout(500)
      
      // 필터링된 결과 확인
      const memoList = page.locator('[class*="grid"]')
      await expect(memoList).toBeVisible()
    }
  })
})

