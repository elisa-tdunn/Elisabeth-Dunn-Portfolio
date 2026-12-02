// Password protection for case studies
// NOTE: This is client-side only and is meant for light gating, not true security.

// TEMPORARY: Set to false to disable password protection
const PASSWORD_PROTECTION_ENABLED = true;

(function() {
    // Early return if password protection is disabled
    if (!PASSWORD_PROTECTION_ENABLED) {
        return;
    }
    
    const currentPage = window.location.pathname;

    // Map URLs to case study numbers and passwords
    let caseStudyNum = null;
    let requiredPassword = null;
    
    // Check for new URL format first
    if (currentPage.match(/evidence-based-reviews(?:\.html)?\/?$/)) {
        caseStudyNum = 7;
        requiredPassword = 'etdwork';
    } else if (currentPage.match(/comp-bands(?:\.html)?\/?$/)) {
        // No password protection for comp-bands
        return;
    } else if (currentPage.match(/comp-statements(?:\.html)?\/?$/)) {
        caseStudyNum = 2;
        requiredPassword = 'etdwork';
    } else if (currentPage.match(/pipeline-forecasts(?:\.html)?\/?$/)) {
        caseStudyNum = 3;
        requiredPassword = 'etdwork';
    } else if (currentPage.match(/branching-conditions(?:\.html)?\/?$/)) {
        caseStudyNum = 4;
        requiredPassword = 'etdwork';
    } else if (currentPage.match(/sms-migration(?:\.html)?\/?$/)) {
        // No password protection for sms-migration
        return;
    } else if (currentPage.match(/coco(?:\.html)?\/?$/)) {
        // Case study 6 (coco) is intentionally not password-protected
        return;
    } else {
        // Fall back to old URL format: "/case-study-2", "/case-study-2/", "/case-study-2.html"
        const match = currentPage.match(/case-study-(\d+)(?:\.html)?\/?$/);
        if (!match) {
            // Not on a case study page
            return;
        }
        caseStudyNum = parseInt(match[1], 10);
        
        // Case study 6 is intentionally not password-protected
        if (caseStudyNum === 6) return;
        
        // Determine required password
        // 1 & 5: under construction
        // 2,3,4: main password
        if (caseStudyNum === 1 || caseStudyNum === 5) {
            requiredPassword = 'etdworkinprogress';
        } else {
            requiredPassword = 'etdwork';
        }
    }
    
    // Check if password is already stored in sessionStorage
    const sessionKey = `case-study-${caseStudyNum}-unlocked`;
    if (sessionStorage.getItem(sessionKey) === 'true') {
        return; // Already unlocked, show the page
    }
    
    // Hide the main content
    const mainContent = document.querySelector('.case-study-main');
    if (mainContent) {
        mainContent.style.display = 'none';
    }
    
    // Create password form
    const passwordContainer = document.createElement('div');
    passwordContainer.className = 'password-container';
    passwordContainer.innerHTML = `
        <div class="password-form-wrapper">
            <div class="password-form">
                <h2 class="password-title">Password Protected</h2>
                <p class="password-subtitle">This case study is password protected.</p>
                <input type="password" id="password-input" class="password-input" placeholder="Enter password" autofocus>
                <button id="password-submit" class="password-submit">Submit</button>
                <p id="password-error" class="password-error" style="display: none;">Incorrect password. Please try again.</p>
            </div>
        </div>
    `;
    
    // Add styles
    const style = document.createElement('style');
    style.textContent = `
        .password-container {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background-color: #FFFFFF;
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 10000;
        }
        .password-form-wrapper {
            width: 100%;
            max-width: 400px;
            padding: 40px;
        }
        .password-form {
            text-align: center;
        }
        .password-title {
            font-family: 'Be Vietnam Pro', sans-serif;
            font-size: 2rem;
            font-weight: 600;
            color: #1a1a1a;
            margin-bottom: 12px;
        }
        .password-subtitle {
            font-family: 'Be Vietnam Pro', sans-serif;
            font-size: 1rem;
            color: #666;
            margin-bottom: 32px;
        }
        .password-input {
            width: 100%;
            padding: 12px 16px;
            font-family: 'Be Vietnam Pro', sans-serif;
            font-size: 1rem;
            border: 1px solid #E1E1E3;
            border-radius: 8px;
            margin-bottom: 16px;
            box-sizing: border-box;
        }
        .password-input:focus {
            outline: none;
            border-color: #1a1a1a;
        }
        .password-submit {
            width: 100%;
            padding: 12px 24px;
            font-family: 'Be Vietnam Pro', sans-serif;
            font-size: 1rem;
            font-weight: 500;
            color: #FFFFFF;
            background-color: #1a1a1a;
            border: none;
            border-radius: 8px;
            cursor: pointer;
            transition: background-color 0.2s;
        }
        .password-submit:hover {
            background-color: #333;
        }
        .password-error {
            font-family: 'Be Vietnam Pro', sans-serif;
            font-size: 0.875rem;
            color: #d32f2f;
            margin-top: 12px;
        }
    `;
    document.head.appendChild(style);
    
    // Insert password form
    document.body.appendChild(passwordContainer);
    
    // Handle password submission
    const passwordInput = document.getElementById('password-input');
    const passwordSubmit = document.getElementById('password-submit');
    const passwordError = document.getElementById('password-error');
    
    function checkPassword() {
        const enteredPassword = passwordInput.value.trim();
        if (enteredPassword === requiredPassword) {
            // Store in sessionStorage
            sessionStorage.setItem(sessionKey, 'true');
            // Remove password form
            passwordContainer.remove();
            // Show main content
            if (mainContent) {
                mainContent.style.display = 'block';
            }

            // Notify other scripts (e.g. hero animations) that the case study is now visible
            window.dispatchEvent(
                new CustomEvent('caseStudyUnlocked', {
                    detail: { caseStudyNum }
                })
            );
        } else {
            passwordError.style.display = 'block';
            passwordInput.value = '';
            passwordInput.focus();
        }
    }
    
    passwordSubmit.addEventListener('click', checkPassword);
    passwordInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            checkPassword();
        }
    });
})();
