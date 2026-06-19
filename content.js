chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'startMacro') {
    runMacro().then(result => {
      sendResponse({ success: result });
    });
    return true;
  }
});

async function runMacro() {
  try {
    console.log('🚀 Starting Striven WO Date Fixer');
    
    const rows = await getWorkOrderRows();
    console.log(`📊 Found ${rows.length} work orders`);
    
    let updated = 0;
    let errors = 0;
    
    for (let i = 0; i < rows.length; i++) {
      try {
        console.log(`Processing row ${i + 1}/${rows.length}`);
        
        const customerCell = rows[i].querySelector('td:nth-child(2), [data-customer]');
        if (!customerCell) continue;
        
        const customerName = customerCell.textContent.trim();
        console.log(`👤 Processing: ${customerName}`);
        
        customerCell.click();
        await sleep(1500);
        
        const lastServiceDate = getFieldValue('Last Service', 'Last Service Date');
        const intervalDays = getFieldValue('Interval', 'Service Interval');
        const nextServiceDate = getFieldValue('Next Service', 'Next Service Date');
        
        if (!lastServiceDate || !intervalDays) {
          console.warn(`⚠️ Missing data for ${customerName}`);
          errors++;
          await goBack();
          continue;
        }
        
        const expectedNext = calculateDate(parseDate(lastServiceDate), parseInt(intervalDays));
        
        if (expectedNext !== nextServiceDate) {
          console.log(`🔧 Fixing: Expected ${expectedNext}, Got ${nextServiceDate}`);
          
          const dateField = document.querySelector('input[type="date"], input[placeholder*="date"], input[placeholder*="Date"]');
          if (dateField) {
            dateField.value = expectedNext;
            dateField.dispatchEvent(new Event('input', { bubbles: true }));
            dateField.dispatchEvent(new Event('change', { bubbles: true }));
            await sleep(800);
          }
          
          const saveBtn = Array.from(document.querySelectorAll('button')).find(b => 
            b.textContent.toLowerCase().includes('save') || b.textContent.toLowerCase().includes('update')
          );
          
          if (saveBtn) {
            saveBtn.click();
            await sleep(2000);
            updated++;
            console.log(`✅ Updated ${customerName}`);
          }
        } else {
          console.log(`✓ ${customerName} OK`);
        }
        
        await goBack();
        await sleep(800);
        
      } catch (error) {
        console.error(`❌ Error row ${i + 1}:`, error);
        errors++;
        await goBack();
      }
    }
    
    console.log(`✨ Complete! Updated: ${updated}, Errors: ${errors}`);
    return true;
    
  } catch (error) {
    console.error('❌ Macro Error:', error);
    return false;
  }
}

async function getWorkOrderRows() {
  await waitForElement('table tbody tr', 5000);
  return Array.from(document.querySelectorAll('table tbody tr'));
}

function getFieldValue(label1, label2) {
  const cells = Array.from(document.querySelectorAll('td, div, span'));
  for (let cell of cells) {
    if (cell.textContent.includes(label1) || cell.textContent.includes(label2)) {
      const parent = cell.closest('tr') || cell.parentElement;
      const value = parent?.querySelector('input')?.value || parent?.textContent;
      return value ? value.trim() : null;
    }
  }
  return null;
}

function parseDate(dateStr) {
  const formats = [/(\d{1,2})\/(\d{1,2})\/(\d{4})/, /(\d{4})-(\d{1,2})-(\d{1,2})/];
  for (let fmt of formats) {
    const match = dateStr.match(fmt);
    if (match) return new Date(match[3], match[1] - 1, match[2]);
  }
  return new Date(dateStr);
}

function calculateDate(lastDate, days) {
  const next = new Date(lastDate);
  next.setDate(next.getDate() + days);
  return formatDate(next);
}

function formatDate(date) {
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const y = date.getFullYear();
  return `${m}/${d}/${y}`;
}

async function goBack() {
  const back = document.querySelector('[class*="back"], button[aria-label*="back"]');
  if (back) {
    back.click();
  } else {
    window.history.back();
  }
  await sleep(1000);
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function waitForElement(selector, timeout = 5000) {
  return new Promise((resolve, reject) => {
    const start = Date.now();
    const check = () => {
      const el = document.querySelector(selector);
      if (el) resolve(el);
      else if (Date.now() - start > timeout) reject(new Error(`${selector} not found`));
      else setTimeout(check, 100);
    };
    check();
  });
}

console.log('✓ Striven WO Date Fixer loaded');
