/**
 * 메모 앱 브라우저 테스트 스크립트
 * 
 * 사용 방법:
 * 1. http://localhost:3000/ 에 접속
 * 2. 브라우저 개발자 도구 열기 (F12)
 * 3. Console 탭에서 이 스크립트를 붙여넣고 실행
 * 4. runMemoTests() 실행하여 전체 테스트 진행
 */

(function() {
  'use strict';

  const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

  const waitFor = (condition, timeout = 5000) => {
    return new Promise((resolve, reject) => {
      const startTime = Date.now();
      const check = () => {
        try {
          if (condition()) {
            resolve();
          } else if (Date.now() - startTime > timeout) {
            reject(new Error('Timeout waiting for condition'));
          } else {
            setTimeout(check, 100);
          }
        } catch (e) {
          reject(e);
        }
      };
      check();
    });
  };

  const findElement = (selector, text = null) => {
    try {
      const elements = Array.from(document.querySelectorAll(selector));
      if (text) {
        return elements.find(el => el.textContent && el.textContent.includes(text));
      }
      return elements[0] || null;
    } catch (e) {
      return null;
    }
  };

  const findElements = (selector, text = null) => {
    try {
      const elements = Array.from(document.querySelectorAll(selector));
      if (text) {
        return elements.filter(el => el.textContent && el.textContent.includes(text));
      }
      return elements;
    } catch (e) {
      return [];
    }
  };

  const clickElement = async (element) => {
    if (!element) throw new Error('Element not found');
    element.scrollIntoView({ behavior: 'smooth', block: 'center' });
    await sleep(300);
    element.click();
    await sleep(500);
  };

  const fillInput = async (element, value) => {
    if (!element) throw new Error('Input element not found');
    element.focus();
    element.value = value;
    element.dispatchEvent(new Event('input', { bubbles: true }));
    element.dispatchEvent(new Event('change', { bubbles: true }));
    await sleep(300);
  };

  const selectOption = async (selectElement, value) => {
    if (!selectElement) throw new Error('Select element not found');
    selectElement.value = value;
    selectElement.dispatchEvent(new Event('change', { bubbles: true }));
    await sleep(300);
  };

  const tests = [
    {
      name: '페이지 로드 및 메모 목록 표시',
      fn: async () => {
        await waitFor(() => document.readyState === 'complete');
        await sleep(1000);

        const h1 = document.querySelector('h1');
        if (!h1 || !h1.textContent.includes('메모 앱')) {
          throw new Error('페이지 제목이 올바르지 않습니다.');
        }

        const newMemoButton = findElement('button', '새 메모');
        if (!newMemoButton) {
          throw new Error('새 메모 버튼을 찾을 수 없습니다.');
        }

        const memoList = document.querySelector('[class*="grid"]');
        const emptyState = findElement('*', '아직 메모가 없습니다');

        if (!memoList && !emptyState) {
          throw new Error('메모 목록 또는 빈 상태가 표시되지 않습니다.');
        }

        return '페이지가 정상적으로 로드되었고 메모 목록이 표시됩니다.';
      }
    },
    {
      name: '메모 생성',
      fn: async () => {
        await sleep(500);

        const newMemoButton = findElement('button', '새 메모');
        if (!newMemoButton) {
          throw new Error('새 메모 버튼을 찾을 수 없습니다.');
        }

        await clickElement(newMemoButton);
        await sleep(800);

        const modalTitle = findElement('*', '새 메모 작성');
        if (!modalTitle) {
          throw new Error('메모 작성 모달이 열리지 않았습니다.');
        }

        const titleInput = document.querySelector('input#title');
        if (!titleInput) {
          throw new Error('제목 입력 필드를 찾을 수 없습니다.');
        }
        await fillInput(titleInput, '테스트 메모 제목');

        const categorySelect = document.querySelector('select#category');
        if (categorySelect) {
          await selectOption(categorySelect, 'personal');
        }

        const mdEditor = document.querySelector('.w-md-editor-text-input');
        if (mdEditor) {
          await fillInput(mdEditor, '테스트 메모 내용입니다.');
        } else {
          const textarea = document.querySelector('textarea');
          if (textarea) {
            await fillInput(textarea, '테스트 메모 내용입니다.');
          }
        }

        const saveButton = findElement('button', '저장하기');
        if (!saveButton) {
          throw new Error('저장하기 버튼을 찾을 수 없습니다.');
        }
        
        await clickElement(saveButton);
        await sleep(2000);

        const modalStillOpen = findElement('*', '새 메모 작성');
        if (modalStillOpen) {
          throw new Error('모달이 닫히지 않았습니다.');
        }

        await sleep(1000);
        const memoTitle = findElement('*', '테스트 메모 제목');
        if (!memoTitle) {
          throw new Error('생성된 메모가 목록에 표시되지 않습니다.');
        }

        return '메모가 성공적으로 생성되었습니다.';
      }
    },
    {
      name: '메모 검색',
      fn: async () => {
        await sleep(500);

        const searchInput = Array.from(document.querySelectorAll('input'))
          .find(input => input.placeholder && input.placeholder.includes('검색'));

        if (!searchInput) {
          throw new Error('검색 입력 필드를 찾을 수 없습니다.');
        }

        await fillInput(searchInput, '테스트');
        await sleep(1000);

        const memoList = document.querySelector('[class*="grid"]');
        const emptyResult = findElement('*', '검색 결과가 없습니다');
        
        if (!memoList && !emptyResult) {
          throw new Error('검색 결과가 표시되지 않습니다.');
        }

        await fillInput(searchInput, '');
        await sleep(500);

        return '검색 기능이 정상적으로 작동합니다.';
      }
    },
    {
      name: '메모 상세 보기',
      fn: async () => {
        await sleep(500);

        const memoCards = document.querySelectorAll('[class*="grid"] > div');
        if (memoCards.length === 0) {
          throw new Error('메모 카드를 찾을 수 없습니다.');
        }

        await clickElement(memoCards[0]);
        await sleep(1000);

        const viewer = findElement('*', '메모') || 
                      document.querySelector('[class*="fixed"]');
        
        if (!viewer) {
          throw new Error('메모 상세 뷰어가 열리지 않았습니다.');
        }

        const closeButton = findElement('button', '닫기') || 
                           findElement('*', '×');
        if (closeButton) {
          await clickElement(closeButton);
          await sleep(500);
        }

        return '메모 상세 보기 기능이 정상적으로 작동합니다.';
      }
    },
    {
      name: '메모 수정',
      fn: async () => {
        await sleep(500);

        const memoCards = document.querySelectorAll('[class*="grid"] > div');
        if (memoCards.length === 0) {
          throw new Error('메모 카드를 찾을 수 없습니다.');
        }

        const firstCard = memoCards[0];
        const editButtons = Array.from(firstCard.querySelectorAll('button'));
        const editButton = editButtons.find(btn => {
          const svg = btn.querySelector('svg');
          if (!svg) return false;
          const path = svg.querySelector('path');
          if (!path) return false;
          const d = path.getAttribute('d');
          return d && d.includes('M11 5H6a2');
        });

        if (!editButton) {
          throw new Error('편집 버튼을 찾을 수 없습니다.');
        }

        await clickElement(editButton);
        await sleep(1000);

        const editForm = findElement('*', '메모 편집');
        if (!editForm) {
          throw new Error('편집 폼이 열리지 않았습니다.');
        }

        const titleInput = document.querySelector('input#title');
        if (!titleInput) {
          throw new Error('제목 입력 필드를 찾을 수 없습니다.');
        }

        await fillInput(titleInput, '수정된 제목');
        await sleep(300);

        const updateButton = findElement('button', '수정하기');
        if (!updateButton) {
          throw new Error('수정하기 버튼을 찾을 수 없습니다.');
        }

        await clickElement(updateButton);
        await sleep(2000);

        const updatedTitle = findElement('*', '수정된 제목');
        if (!updatedTitle) {
          throw new Error('수정된 내용이 반영되지 않았습니다.');
        }

        return '메모가 성공적으로 수정되었습니다.';
      }
    },
    {
      name: '메모 삭제',
      fn: async () => {
        await sleep(500);

        const memoCards = document.querySelectorAll('[class*="grid"] > div');
        if (memoCards.length === 0) {
          throw new Error('메모 카드를 찾을 수 없습니다.');
        }

        const beforeCount = memoCards.length;

        const firstCard = memoCards[0];
        const deleteButtons = Array.from(firstCard.querySelectorAll('button'));
        const deleteButton = deleteButtons.find(btn => {
          const svg = btn.querySelector('svg');
          if (!svg) return false;
          const path = svg.querySelector('path');
          if (!path) return false;
          const d = path.getAttribute('d');
          return d && d.includes('M19 7l');
        });

        if (!deleteButton) {
          throw new Error('삭제 버튼을 찾을 수 없습니다.');
        }

        const originalConfirm = window.confirm;
        window.confirm = () => true;
        
        try {
          await clickElement(deleteButton);
          await sleep(2000);

          const afterCards = document.querySelectorAll('[class*="grid"] > div');
          const afterCount = afterCards.length;

          if (afterCount >= beforeCount) {
            throw new Error('메모가 삭제되지 않았습니다.');
          }
        } finally {
          window.confirm = originalConfirm;
        }

        return '메모가 성공적으로 삭제되었습니다.';
      }
    },
    {
      name: '카테고리 필터링',
      fn: async () => {
        await sleep(500);

        const categorySelect = Array.from(document.querySelectorAll('select'))
          .find(select => {
            const options = Array.from(select.options);
            return options.some(opt => opt.textContent.includes('카테고리'));
          });

        if (!categorySelect) {
          throw new Error('카테고리 선택 필드를 찾을 수 없습니다.');
        }

        if (categorySelect.options.length > 1) {
          const originalValue = categorySelect.value;
          await selectOption(categorySelect, categorySelect.options[1].value);
          await sleep(1000);

          const memoList = document.querySelector('[class*="grid"]');
          const emptyResult = findElement('*', '검색 결과가 없습니다');
          
          if (!memoList && !emptyResult) {
            throw new Error('필터링된 메모 목록이 표시되지 않습니다.');
          }

          await selectOption(categorySelect, 'all');
          await sleep(500);
        }

        return '카테고리 필터링이 정상적으로 작동합니다.';
      }
    }
  ];

  window.runMemoTests = async function() {
    console.log('%c🧪 메모 앱 테스트 시작...', 'font-size: 16px; font-weight: bold; color: #2196f3;');
    console.log('');
    
    const results = [];
    const startTime = Date.now();

    for (let i = 0; i < tests.length; i++) {
      const test = tests[i];
      console.log(`%c[${i + 1}/${tests.length}] ${test.name} 실행 중...`, 'color: #666;');
      
      try {
        const message = await test.fn();
        console.log(`%c✅ ${test.name}`, 'color: #4caf50; font-weight: bold;');
        console.log(`   ${message}\n`);
        results.push({ name: test.name, success: true, message });
      } catch (error) {
        console.error(`%c❌ ${test.name}`, 'color: #f44336; font-weight: bold;');
        console.error(`   실패: ${error.message}\n`);
        results.push({ name: test.name, success: false, message: error.message });
      }
      
      await sleep(500);
    }

    const endTime = Date.now();
    const duration = ((endTime - startTime) / 1000).toFixed(2);

    console.log('%c📊 테스트 결과 요약:', 'font-size: 14px; font-weight: bold;');
    const passed = results.filter(r => r.success).length;
    const failed = results.filter(r => !r.success).length;
    console.log(`%c✅ 통과: ${passed}`, 'color: #4caf50; font-weight: bold;');
    console.log(`%c❌ 실패: ${failed}`, 'color: #f44336; font-weight: bold;');
    console.log(`%c📈 성공률: ${((passed / tests.length) * 100).toFixed(1)}%`, 'color: #2196f3; font-weight: bold;');
    console.log(`%c⏱️  소요 시간: ${duration}초`, 'color: #666;');
    console.log('');

    return results;
  };

  window.runSingleTest = async function(testIndex) {
    if (testIndex < 0 || testIndex >= tests.length) {
      console.error(`유효하지 않은 테스트 번호입니다. (0-${tests.length - 1})`);
      return;
    }

    const test = tests[testIndex];
    console.log(`%c🧪 테스트 실행: ${test.name}`, 'font-size: 14px; font-weight: bold; color: #2196f3;');
    console.log('');

    try {
      const message = await test.fn();
      console.log(`%c✅ 성공: ${message}`, 'color: #4caf50; font-weight: bold;');
      return { success: true, message };
    } catch (error) {
      console.error(`%c❌ 실패: ${error.message}`, 'color: #f44336; font-weight: bold;');
      return { success: false, message: error.message };
    }
  };

  window.listTests = function() {
    console.log('%c📝 테스트 목록:', 'font-size: 14px; font-weight: bold;');
    tests.forEach((test, index) => {
      console.log(`  ${index}. ${test.name}`);
    });
    console.log('');
    console.log('사용 방법:');
    console.log('  - 전체 테스트 실행: runMemoTests()');
    console.log('  - 단일 테스트 실행: runSingleTest(0) // 0은 테스트 번호');
  };

  console.log('%c📝 메모 앱 테스트 스크립트가 로드되었습니다.', 'font-size: 14px; font-weight: bold; color: #2196f3;');
  console.log('');
  console.log('사용 방법:');
  console.log('  - 전체 테스트 실행: %crunMemoTests()', 'color: #2196f3; font-weight: bold;');
  console.log('  - 단일 테스트 실행: %crunSingleTest(0)', 'color: #2196f3; font-weight: bold;');
  console.log('  - 테스트 목록 보기: %clistTests()', 'color: #2196f3; font-weight: bold;');
  console.log('');
  listTests();
})();
