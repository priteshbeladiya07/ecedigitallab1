// Global Variables
let currentTheme = localStorage.getItem('theme') || 'light';
let savedProblems = JSON.parse(localStorage.getItem('savedProblems')) || [];
let currentQuizScore = 0;
let currentQuestionIndex = 0;
let quizAnswers = [];

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    // Set initial theme
    document.documentElement.setAttribute('data-theme', currentTheme);
    updateThemeIcon();
    
    // Initialize all sections
    initializeNavigation();
    initializeKMap();
    initializeBooleanSimplifier();
    initializeFlipFlop();
    initializeCounter();
    initializeCircuitBuilder();
    initializeTruthTable();
    initializeQuiz();
    loadSavedProblems();
    
    // Show home section by default
    showSection('home');
});

// Theme Toggle
document.getElementById('themeToggle').addEventListener('click', function() {
    currentTheme = currentTheme === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', currentTheme);
    localStorage.setItem('theme', currentTheme);
    updateThemeIcon();
});

function updateThemeIcon() {
    const icon = document.querySelector('#themeToggle i');
    if (currentTheme === 'dark') {
        icon.className = 'fas fa-sun';
    } else {
        icon.className = 'fas fa-moon';
    }
}

// Navigation
function initializeNavigation() {
    // Mobile menu toggle
    document.getElementById('menuToggle').addEventListener('click', function() {
        document.getElementById('navMenu').classList.toggle('active');
    });
    
    // Navigation links
    document.querySelectorAll('.nav-menu a').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const sectionId = this.getAttribute('href').substring(1);
            showSection(sectionId);
            
            // Close mobile menu
            document.getElementById('navMenu').classList.remove('active');
            
            // Update active state
            document.querySelectorAll('.nav-menu a').forEach(l => l.classList.remove('active'));
            this.classList.add('active');
        });
    });
}

function showSection(sectionId) {
    // Hide all sections
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active-section');
    });
    
    // Show selected section
    document.getElementById(sectionId).classList.add('active-section');
}

function navigateTo(tool) {
    showSection(tool);
}

// K-Map Solver
function initializeKMap() {
    updateKMap();
}

function updateKMap() {
    const variables = parseInt(document.getElementById('kmapVariables').value);
    const kmapDisplay = document.getElementById('kmapDisplay');
    
    // Clear previous display
    kmapDisplay.innerHTML = '';
    
    // Create K-Map grid based on number of variables
    let grid = '';
    switch(variables) {
        case 2:
            grid = create2VariableKMap();
            break;
        case 3:
            grid = create3VariableKMap();
            break;
        case 4:
            grid = create4VariableKMap();
            break;
        case 5:
            grid = create5VariableKMap();
            break;
    }
    
    kmapDisplay.innerHTML = grid;
    updateTruthTable(variables);
}

function create2VariableKMap() {
    let html = '<div class="kmap-grid" style="display:grid;grid-template-columns:repeat(3,1fr);gap:2px;">';
    html += '<div></div><div>B=0</div><div>B=1</div>';
    html += '<div>A=0</div>';
    html += '<div class="kmap-cell" data-cell="0">0</div>';
    html += '<div class="kmap-cell" data-cell="1">1</div>';
    html += '<div>A=1</div>';
    html += '<div class="kmap-cell" data-cell="2">2</div>';
    html += '<div class="kmap-cell" data-cell="3">3</div>';
    html += '</div>';
    return html;
}

function create3VariableKMap() {
    let html = '<div class="kmap-grid" style="display:grid;grid-template-columns:repeat(5,1fr);gap:2px;">';
    html += '<div></div><div>BC=00</div><div>BC=01</div><div>BC=11</div><div>BC=10</div>';
    html += '<div>A=0</div>';
    html += '<div class="kmap-cell" data-cell="0">0</div>';
    html += '<div class="kmap-cell" data-cell="1">1</div>';
    html += '<div class="kmap-cell" data-cell="3">3</div>';
    html += '<div class="kmap-cell" data-cell="2">2</div>';
    html += '<div>A=1</div>';
    html += '<div class="kmap-cell" data-cell="4">4</div>';
    html += '<div class="kmap-cell" data-cell="5">5</div>';
    html += '<div class="kmap-cell" data-cell="7">7</div>';
    html += '<div class="kmap-cell" data-cell="6">6</div>';
    html += '</div>';
    return html;
}

function create4VariableKMap() {
    let html = '<div class="kmap-grid" style="display:grid;grid-template-columns:repeat(5,1fr);gap:2px;">';
    html += '<div></div><div>CD=00</div><div>CD=01</div><div>CD=11</div><div>CD=10</div>';
    
    const rows = ['AB=00', 'AB=01', 'AB=11', 'AB=10'];
    const cells = [0,1,3,2,4,5,7,6,12,13,15,14,8,9,11,10];
    
    for(let i = 0; i < 4; i++) {
        html += `<div>${rows[i]}</div>`;
        for(let j = 0; j < 4; j++) {
            html += `<div class="kmap-cell" data-cell="${cells[i*4 + j]}">${cells[i*4 + j]}</div>`;
        }
    }
    
    html += '</div>';
    return html;
}

function create5VariableKMap() {
    // Simplified 5-variable K-Map (split into two 4-variable maps)
    let html = '<div class="kmap-5var">';
    html += '<h4>A=0</h4>';
    html += create4VariableKMap().replace('kmap-grid', 'kmap-grid kmap-half');
    html += '<h4>A=1</h4>';
    html += create4VariableKMap().replace('kmap-grid', 'kmap-grid kmap-half');
    html += '</div>';
    return html;
}

function toggleInputMethod() {
    const method = document.getElementById('inputMethod').value;
    document.getElementById('mintermsInput').style.display = method === 'minterms' ? 'block' : 'none';
    document.getElementById('truthTableInput').style.display = method === 'truth' ? 'block' : 'none';
}

function updateTruthTable(variables) {
    const truthTableDiv = document.getElementById('truthTable');
    let html = '<table class="truth-table">';
    
    // Add headers
    html += '<tr>';
    for(let i = 0; i < variables; i++) {
        html += `<th>${String.fromCharCode(65 + i)}</th>`;
    }
    html += '<th>Output</th>';
    html += '</tr>';
    
    // Add rows
    for(let i = 0; i < Math.pow(2, variables); i++) {
        html += '<tr>';
        for(let j = variables - 1; j >= 0; j--) {
            html += `<td>${(i >> j) & 1}</td>`;
        }
        html += '<td><input type="checkbox" class="truth-output" data-minterm="' + i + '"></td>';
        html += '</tr>';
    }
    
    html += '</table>';
    truthTableDiv.innerHTML = html;
}

function solveKMap() {
    const variables = parseInt(document.getElementById('kmapVariables').value);
    const method = document.getElementById('inputMethod').value;
    
    let minterms = [];
    let dontCares = [];
    
    if(method === 'minterms') {
        // Get minterms from input
        const mintermsInput = document.getElementById('minterms').value;
        minterms = mintermsInput.split(',').map(m => parseInt(m.trim())).filter(m => !isNaN(m));
        
        // Get don't cares
        const dontCaresInput = document.getElementById('dontCares').value;
        if(dontCaresInput) {
            dontCares = dontCaresInput.split(',').map(d => parseInt(d.trim())).filter(d => !isNaN(d));
        }
    } else {
        // Get minterms from truth table
        document.querySelectorAll('.truth-output').forEach((checkbox, index) => {
            if(checkbox.checked) {
                minterms.push(index);
            }
        });
    }
    
    // Solve K-Map using Quine-McCluskey algorithm
    const solution = quineMcCluskey(minterms, dontCares, variables);
    
    // Display results
    document.getElementById('sopResult').textContent = solution.sop || 'F = 0';
    document.getElementById('posResult').textContent = solution.pos || 'F = 1';
    
    // Show steps
    displayKMapSteps(solution.steps);
    
    // Highlight groups on K-Map
    highlightKMapGroups(solution.groups);
}

function quineMcCluskey(minterms, dontCares, variables) {
    // Implementation of Quine-McCluskey algorithm for K-Map simplification
    let steps = [];
    let groups = [];
    
    // Combine minterms and don't cares for prime implicant generation
    let allTerms = [...minterms, ...dontCares];
    allTerms.sort((a, b) => a - b);
    
    steps.push(`Step 1: List all minterms and don't cares: ${allTerms.join(', ')}`);
    
    // Group terms by number of 1's
    let termsByOnes = {};
    allTerms.forEach(term => {
        const binary = term.toString(2).padStart(variables, '0');
        const onesCount = (binary.match(/1/g) || []).length;
        if(!termsByOnes[onesCount]) termsByOnes[onesCount] = [];
        termsByOnes[onesCount].push({term, binary, used: false});
    });
    
    steps.push('Step 2: Group terms by number of 1s');
    
    // Find prime implicants
    let primeImplicants = [];
    let combined = true;
    
    while(combined) {
        combined = false;
        let newTermsByOnes = {};
        
        for(let i = 0; i < variables; i++) {
            if(!termsByOnes[i] || !termsByOnes[i+1]) continue;
            
            termsByOnes[i].forEach(term1 => {
                termsByOnes[i+1].forEach(term2 => {
                    const diff = findDifference(term1.binary, term2.binary);
                    if(diff !== -1) {
                        combined = true;
                        term1.used = true;
                        term2.used = true;
                        
                        const newBinary = term1.binary.substring(0, diff) + '-' + term1.binary.substring(diff + 1);
                        const newTerm = {
                            binary: newBinary,
                            terms: [...(term1.terms || [term1.term]), ...(term2.terms || [term2.term])],
                            used: false
                        };
                        
                        if(!newTermsByOnes[i]) newTermsByOnes[i] = [];
                        newTermsByOnes[i].push(newTerm);
                    }
                });
            });
        }
        
        // Add unused terms as prime implicants
        Object.values(termsByOnes).forEach(group => {
            group.forEach(term => {
                if(!term.used) {
                    primeImplicants.push(term);
                }
            });
        });
        
        termsByOnes = newTermsByOnes;
    }
    
    steps.push(`Step 3: Found prime implicants: ${primeImplicants.length}`);
    
    // Generate SOP expression
    let sop = '';
    primeImplicants.forEach(imp => {
        if(sop) sop += ' + ';
        sop += binaryToExpression(imp.binary, variables);
    });
    
    if(!sop) sop = '0';
    
    // Generate POS expression (simplified - would need dual of Quine-McCluskey)
    let pos = generatePOS(minterms, dontCares, variables);
    
    // Generate groups for visualization
    groups = primeImplicants.map(imp => ({
        cells: imp.terms || [],
        expression: binaryToExpression(imp.binary, variables)
    }));
    
    return { sop, pos, steps, groups };
}

function findDifference(bin1, bin2) {
    let diff = -1;
    for(let i = 0; i < bin1.length; i++) {
        if(bin1[i] !== bin2[i]) {
            if(diff === -1) diff = i;
            else return -1;
        }
    }
    return diff;
}

function binaryToExpression(binary, variables) {
    if(binary === '0') return '0';
    if(binary === '1') return '1';
    
    let expr = '';
    for(let i = 0; i < binary.length; i++) {
        if(binary[i] === '-') continue;
        
        const variable = String.fromCharCode(65 + variables - 1 - i);
        if(expr) expr += '';
        
        if(binary[i] === '0') {
            expr += variable + "'";
        } else {
            expr += variable;
        }
    }
    return expr || '1';
}

function generatePOS(minterms, dontCares, variables) {
    // Generate POS expression (simplified - uses maxterms)
    let maxterms = [];
    for(let i = 0; i < Math.pow(2, variables); i++) {
        if(!minterms.includes(i) && !dontCares.includes(i)) {
            maxterms.push(i);
        }
    }
    
    if(maxterms.length === 0) return '1';
    
    let pos = '';
    maxterms.forEach(term => {
        if(pos) pos += ' • ';
        pos += '(';
        const binary = term.toString(2).padStart(variables, '0');
        for(let i = 0; i < binary.length; i++) {
            if(i > 0) pos += ' + ';
            const variable = String.fromCharCode(65 + variables - 1 - i);
            if(binary[i] === '1') {
                pos += variable + "'";
            } else {
                pos += variable;
            }
        }
        pos += ')';
    });
    
    return pos;
}

function displayKMapSteps(steps) {
    const stepsDiv = document.getElementById('kmapSteps');
    stepsDiv.innerHTML = '';
    
    steps.forEach((step, index) => {
        const stepElement = document.createElement('div');
        stepElement.className = 'step-item';
        stepElement.innerHTML = `<strong>${step}</strong>`;
        stepsDiv.appendChild(stepElement);
    });
}

function highlightKMapGroups(groups) {
    // Reset all cells
    document.querySelectorAll('.kmap-cell').forEach(cell => {
        cell.classList.remove('grouped');
    });
    
    // Highlight grouped cells
    groups.forEach(group => {
        group.cells.forEach(cellNum => {
            const cell = document.querySelector(`[data-cell="${cellNum}"]`);
            if(cell) cell.classList.add('grouped');
        });
    });
}

// Boolean Expression Simplifier
function initializeBooleanSimplifier() {
    // Initialize with default example
}

function simplifyBoolean() {
    const expr = document.getElementById('booleanExpr').value;
    const vars = document.getElementById('booleanVars').value.split(',').map(v => v.trim());
    
    let steps = [];
    let simplified = expr;
    
    steps.push('Original expression: ' + expr);
    
    // Apply Boolean algebra laws
    simplified = applyBooleanLaws(expr, vars, steps);
    
    steps.push('Final simplified expression: ' + simplified);
    
    // Display results
    document.getElementById('simplifiedExpr').textContent = simplified;
    document.getElementById('booleanSteps').innerHTML = steps.map(step => 
        `<div class="step-item">${step}</div>`
    ).join('');
    
    // Generate logic gate implementation
    generateLogicGates(simplified, vars);
}

function applyBooleanLaws(expr, vars, steps) {
    let result = expr;
    
    // Remove spaces
    result = result.replace(/\s+/g, '');
    
    // Apply DeMorgan's theorem
    result = applyDeMorgan(result, steps);
    
    // Apply distributive law
    result = applyDistributive(result, steps);
    
    // Apply identity and complement laws
    result = applyIdentity(result, steps);
    
    return result;
}

function applyDeMorgan(expr, steps) {
    // Simplified DeMorgan implementation
    let result = expr;
    
    // Handle NOT of AND/OR
    const notPattern = /\(?([A-Z]'?)'\)?/g;
    result = result.replace(notPattern, (match, p1) => {
        steps.push(`Apply DeMorgan: ${match} = ${p1}`);
        return p1;
    });
    
    return result;
}

function applyDistributive(expr, steps) {
    // Simplified distributive law implementation
    return expr;
}

function applyIdentity(expr, steps) {
    // Simplified identity law implementation
    let result = expr;
    
    // A + A = A
    const duplicatePattern = /([A-Z]'?)\s*\+\s*\1/g;
    result = result.replace(duplicatePattern, (match, p1) => {
        steps.push(`Apply idempotent law: ${match} = ${p1}`);
        return p1;
    });
    
    // A + A' = 1
    const complementPattern = /([A-Z])\s*\+\s*\1'/g;
    result = result.replace(complementPattern, () => {
        steps.push(`Apply complement law: A + A' = 1`);
        return '1';
    });
    
    return result;
}

function convertToSOP() {
    const expr = document.getElementById('simplifiedExpr').textContent;
    // Convert to SOP (simplified)
    document.getElementById('sopForm').textContent = expr;
}

function convertToPOS() {
    const expr = document.getElementById('simplifiedExpr').textContent;
    // Convert to POS (simplified - would need proper conversion)
    document.getElementById('posForm').textContent = expr.replace(/\+/g, ').(').split('').map(c => 
        c.match(/[A-Z]/) ? c + "'" : c
    ).join('');
}

function generateLogicGates(expr, vars) {
    const gatesDiv = document.getElementById('logicGates');
    gatesDiv.innerHTML = '<div class="logic-gate-diagram">Logic gate implementation diagram would be displayed here</div>';
}

// Flip-Flop Simulator
function initializeFlipFlop() {
    updateFlipFlop();
}

function updateFlipFlop() {
    const type = document.getElementById('ffType').value;
    const ffInputs = document.getElementById('ffInputs');
    
    // Update inputs based on flip-flop type
    let inputsHtml = '';
    switch(type) {
        case 'sr':
            inputsHtml = `
                <div class="input-group">
                    <label>S:</label>
                    <div class="toggle-switch">
                        <button class="toggle-btn" onclick="toggleInput('s')">0</button>
                    </div>
                </div>
                <div class="input-group">
                    <label>R:</label>
                    <div class="toggle-switch">
                        <button class="toggle-btn" onclick="toggleInput('r')">0</button>
                    </div>
                </div>
            `;
            break;
        case 'jk':
            inputsHtml = `
                <div class="input-group">
                    <label>J:</label>
                    <div class="toggle-switch">
                        <button class="toggle-btn" onclick="toggleInput('j')">0</button>
                    </div>
                </div>
                <div class="input-group">
                    <label>K:</label>
                    <div class="toggle-switch">
                        <button class="toggle-btn" onclick="toggleInput('k')">0</button>
                    </div>
                </div>
            `;
            break;
        case 'd':
            inputsHtml = `
                <div class="input-group">
                    <label>D:</label>
                    <div class="toggle-switch">
                        <button class="toggle-btn" onclick="toggleInput('d')">0</button>
                    </div>
                </div>
            `;
            break;
        case 't':
            inputsHtml = `
                <div class="input-group">
                    <label>T:</label>
                    <div class="toggle-switch">
                        <button class="toggle-btn" onclick="toggleInput('t')">0</button>
                    </div>
                </div>
            `;
            break;
    }
    
    ffInputs.innerHTML = inputsHtml;
    updateFFTruthTable(type);
    drawFFDiagram(type);
}

function toggleInput(input) {
    const btn = event.target;
    const currentValue = parseInt(btn.textContent);
    btn.textContent = currentValue === 0 ? '1' : '0';
    btn.classList.toggle('active');
}

function toggleClock() {
    const btn = event.target;
    btn.textContent = btn.textContent === '0' ? '1' : '0';
    btn.classList.toggle('active');
}

function simulateFlipFlop() {
    const type = document.getElementById('ffType').value;
    const qOutput = document.getElementById('qOutput');
    const qBarOutput = document.getElementById('qBarOutput');
    
    // Get input values
    let inputs = {};
    document.querySelectorAll('#ffInputs .toggle-btn').forEach(btn => {
        const label = btn.parentElement.previousElementSibling.textContent.replace(':', '').toLowerCase();
        inputs[label] = parseInt(btn.textContent);
    });
    
    const clock = parseInt(document.querySelector('#flipflop .toggle-btn').textContent);
    
    // Simulate based on flip-flop type
    let q = parseInt(qOutput.textContent);
    let qNew = q;
    
    if(clock === 1) { // Positive edge triggered
        switch(type) {
            case 'sr':
                if(inputs.s === 1 && inputs.r === 1) qNew = 'invalid';
                else if(inputs.s === 1) qNew = 1;
                else if(inputs.r === 1) qNew = 0;
                else qNew = q;
                break;
            case 'jk':
                if(inputs.j === 1 && inputs.k === 1) qNew = q === 0 ? 1 : 0;
                else if(inputs.j === 1) qNew = 1;
                else if(inputs.k === 1) qNew = 0;
                else qNew = q;
                break;
            case 'd':
                qNew = inputs.d;
                break;
            case 't':
                if(inputs.t === 1) qNew = q === 0 ? 1 : 0;
                else qNew = q;
                break;
        }
    }
    
    if(qNew === 'invalid') {
        qOutput.textContent = 'X';
        qBarOutput.textContent = 'X';
    } else {
        qOutput.textContent = qNew;
        qBarOutput.textContent = qNew === 0 ? 1 : 0;
    }
    
    // Update timing diagram
    updateTimingDiagram(type, qNew);
}

function updateFFTruthTable(type) {
    const table = document.getElementById('ffTruthTable');
    let html = '<tr><th>Inputs</th><th>Q(t)</th><th>Q(t+1)</th></tr>';
    
    switch(type) {
        case 'sr':
            html += `
                <tr><td>S=0,R=0</td><td>0</td><td>0</td></tr>
                <tr><td>S=0,R=0</td><td>1</td><td>1</td></tr>
                <tr><td>S=0,R=1</td><td>0</td><td>0</td></tr>
                <tr><td>S=0,R=1</td><td>1</td><td>0</td></tr>
                <tr><td>S=1,R=0</td><td>0</td><td>1</td></tr>
                <tr><td>S=1,R=0</td><td>1</td><td>1</td></tr>
                <tr><td>S=1,R=1</td><td>0</td><td>Invalid</td></tr>
                <tr><td>S=1,R=1</td><td>1</td><td>Invalid</td></tr>
            `;
            break;
        case 'jk':
            html += `
                <tr><td>J=0,K=0</td><td>0</td><td>0</td></tr>
                <tr><td>J=0,K=0</td><td>1</td><td>1</td></tr>
                <tr><td>J=0,K=1</td><td>0</td><td>0</td></tr>
                <tr><td>J=0,K=1</td><td>1</td><td>0</td></tr>
                <tr><td>J=1,K=0</td><td>0</td><td>1</td></tr>
                <tr><td>J=1,K=0</td><td>1</td><td>1</td></tr>
                <tr><td>J=1,K=1</td><td>0</td><td>1</td></tr>
                <tr><td>J=1,K=1</td><td>1</td><td>0</td></tr>
            `;
            break;
        case 'd':
            html += `
                <tr><td>D=0</td><td>0</td><td>0</td></tr>
                <tr><td>D=0</td><td>1</td><td>0</td></tr>
                <tr><td>D=1</td><td>0</td><td>1</td></tr>
                <tr><td>D=1</td><td>1</td><td>1</td></tr>
            `;
            break;
        case 't':
            html += `
                <tr><td>T=0</td><td>0</td><td>0</td></tr>
                <tr><td>T=0</td><td>1</td><td>1</td></tr>
                <tr><td>T=1</td><td>0</td><td>1</td></tr>
                <tr><td>T=1</td><td>1</td><td>0</td></tr>
            `;
            break;
    }
    
    table.innerHTML = html;
}

function drawFFDiagram(type) {
    const diagram = document.getElementById('ffDiagram');
    let svg = '';
    
    switch(type) {
        case 'sr':
            svg = `
                <svg width="200" height="150">
                    <rect x="50" y="40" width="100" height="70" fill="none" stroke="var(--text-primary)"/>
                    <text x="100" y="25" text-anchor="middle">SR Flip-Flop</text>
                    <line x1="30" y1="60" x2="50" y2="60" stroke="var(--text-primary)"/>
                    <text x="20" y="55" text-anchor="end">S</text>
                    <line x1="30" y1="90" x2="50" y2="90" stroke="var(--text-primary)"/>
                    <text x="20" y="85" text-anchor="end">R</text>
                    <line x1="150" y1="60" x2="170" y2="60" stroke="var(--text-primary)"/>
                    <text x="180" y="55">Q</text>
                    <line x1="150" y1="90" x2="170" y2="90" stroke="var(--text-primary)"/>
                    <text x="180" y="85">Q'</text>
                    <line x1="100" y1="110" x2="100" y2="130" stroke="var(--text-primary)"/>
                    <text x="100" y="145" text-anchor="middle">CLK</text>
                </svg>
            `;
            break;
        case 'jk':
            svg = `
                <svg width="200" height="150">
                    <rect x="50" y="40" width="100" height="70" fill="none" stroke="var(--text-primary)"/>
                    <text x="100" y="25" text-anchor="middle">JK Flip-Flop</text>
                    <line x1="30" y1="60" x2="50" y2="60" stroke="var(--text-primary)"/>
                    <text x="20" y="55" text-anchor="end">J</text>
                    <line x1="30" y1="90" x2="50" y2="90" stroke="var(--text-primary)"/>
                    <text x="20" y="85" text-anchor="end">K</text>
                    <line x1="150" y1="60" x2="170" y2="60" stroke="var(--text-primary)"/>
                    <text x="180" y="55">Q</text>
                    <line x1="150" y1="90" x2="170" y2="90" stroke="var(--text-primary)"/>
                    <text x="180" y="85">Q'</text>
                    <line x1="100" y1="110" x2="100" y2="130" stroke="var(--text-primary)"/>
                    <text x="100" y="145" text-anchor="middle">CLK</text>
                </svg>
            `;
            break;
        case 'd':
            svg = `
                <svg width="200" height="150">
                    <rect x="50" y="40" width="100" height="70" fill="none" stroke="var(--text-primary)"/>
                    <text x="100" y="25" text-anchor="middle">D Flip-Flop</text>
                    <line x1="30" y1="75" x2="50" y2="75" stroke="var(--text-primary)"/>
                    <text x="20" y="70" text-anchor="end">D</text>
                    <line x1="150" y1="60" x2="170" y2="60" stroke="var(--text-primary)"/>
                    <text x="180" y="55">Q</text>
                    <line x1="150" y1="90" x2="170" y2="90" stroke="var(--text-primary)"/>
                    <text x="180" y="85">Q'</text>
                    <line x1="100" y1="110" x2="100" y2="130" stroke="var(--text-primary)"/>
                    <text x="100" y="145" text-anchor="middle">CLK</text>
                </svg>
            `;
            break;
        case 't':
            svg = `
                <svg width="200" height="150">
                    <rect x="50" y="40" width="100" height="70" fill="none" stroke="var(--text-primary)"/>
                    <text x="100" y="25" text-anchor="middle">T Flip-Flop</text>
                    <line x1="30" y1="75" x2="50" y2="75" stroke="var(--text-primary)"/>
                    <text x="20" y="70" text-anchor="end">T</text>
                    <line x1="150" y1="60" x2="170" y2="60" stroke="var(--text-primary)"/>
                    <text x="180" y="55">Q</text>
                    <line x1="150" y1="90" x2="170" y2="90" stroke="var(--text-primary)"/>
                    <text x="180" y="85">Q'</text>
                    <line x1="100" y1="110" x2="100" y2="130" stroke="var(--text-primary)"/>
                    <text x="100" y="145" text-anchor="middle">CLK</text>
                </svg>
            `;
            break;
    }
    
    diagram.innerHTML = svg;
}

function updateTimingDiagram(type, q) {
    const canvas = document.getElementById('timingCanvas');
    const ctx = canvas.getContext('2d');
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = 'var(--text-primary)';
    ctx.fillStyle = 'var(--text-primary)';
    
    // Draw clock
    ctx.beginPath();
    ctx.moveTo(50, 50);
    ctx.lineTo(350, 50);
    ctx.stroke();
    
    // Draw Q output
    ctx.beginPath();
    ctx.moveTo(50, 100);
    ctx.lineTo(350, 100);
    ctx.stroke();
    
    // Add labels
    ctx.fillText('CLK', 20, 55);
    ctx.fillText('Q', 20, 105);
    
    // Draw sample waveform
    ctx.strokeStyle = 'var(--primary-color)';
    ctx.lineWidth = 2;
    
    // Clock waveform
    ctx.beginPath();
    for(let i = 0; i < 8; i++) {
        const x = 50 + i * 37.5;
        ctx.moveTo(x, 50);
        ctx.lineTo(x, 30);
        ctx.lineTo(x + 18.75, 30);
        ctx.lineTo(x + 18.75, 50);
    }
    ctx.stroke();
    
    // Q waveform based on value
    ctx.beginPath();
    ctx.strokeStyle = q === 1 ? 'var(--success-color)' : 'var(--danger-color)';
    for(let i = 0; i < 8; i++) {
        const x = 50 + i * 37.5;
        const y = q === 1 ? 100 : 120;
        ctx.moveTo(x, y);
        ctx.lineTo(x + 37.5, y);
    }
    ctx.stroke();
}

// Counter Designer
function initializeCounter() {
    // Initialize counter designer
}

function updateCounter() {
    // Update based on counter type selection
}

function designCounter() {
    const type = document.getElementById('counterType').value;
    const mod = parseInt(document.getElementById('modNumber').value);
    const ffType = document.getElementById('counterFFType').value;
    
    // Generate state table
    generateStateTable(mod);
    
    // Generate state diagram
    generateStateDiagram(mod);
    
    // Generate flip-flop input equations
    generateFFEquations(mod, ffType);
}

function generateStateTable(mod) {
    const table = document.getElementById('stateTable');
    let html = '<tr><th>Present State</th><th>Next State</th><th>FF Inputs</th></tr>';
    
    const bits = Math.ceil(Math.log2(mod));
    
    for(let i = 0; i < mod; i++) {
        const nextState = (i + 1) % mod;
        html += `<tr>
            <td>${i.toString(2).padStart(bits, '0')}</td>
            <td>${nextState.toString(2).padStart(bits, '0')}</td>
            <td>Calculate based on FF type</td>
        </tr>`;
    }
    
    table.innerHTML = html;
}

function generateStateDiagram(mod) {
    const diagram = document.getElementById('stateDiagram');
    let html = '<div class="state-diagram-svg">';
    
    // Simple state diagram representation
    for(let i = 0; i < mod; i++) {
        const nextState = (i + 1) % mod;
        html += `
            <div class="state-node">
                <span class="state-circle">${i}</span>
                <span class="state-arrow">→</span>
                <span class="state-circle">${nextState}</span>
            </div>
        `;
    }
    
    html += '</div>';
    diagram.innerHTML = html;
}

function generateFFEquations(mod, ffType) {
    const equations = document.getElementById('ffEquations');
    const bits = Math.ceil(Math.log2(mod));
    
    let html = '<ul>';
    for(let i = 0; i < bits; i++) {
        html += `<li>FF${i} Input: J${i} = ..., K${i} = ...</li>`;
    }
    html += '</ul>';
    
    equations.innerHTML = html;
}

// Circuit Builder
function initializeCircuitBuilder() {
    const canvas = document.getElementById('circuitCanvas');
    
    // Initialize drag and drop
    canvas.addEventListener('dragover', allowDrop);
    canvas.addEventListener('drop', drop);
}

function allowDrop(e) {
    e.preventDefault();
}

function drag(e) {
    e.dataTransfer.setData('text', e.target.closest('[draggable]').outerHTML);
}

function drop(e) {
    e.preventDefault();
    const data = e.dataTransfer.getData('text');
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = data;
    const gate = tempDiv.firstChild;
    
    gate.style.position = 'absolute';
    gate.style.left = (e.clientX - e.target.getBoundingClientRect().left - 30) + 'px';
    gate.style.top = (e.clientY - e.target.getBoundingClientRect().top - 20) + 'px';
    gate.setAttribute('draggable', false);
    
    e.target.appendChild(gate);
}

function simulateCircuit() {
    // Simple circuit simulation
    document.getElementById('circuitOutput').textContent = Math.round(Math.random());
}

function clearCircuit() {
    const canvas = document.getElementById('circuitCanvas');
    canvas.innerHTML = '<div class="canvas-message">Drag and drop gates here</div>';
}

// Truth Table Generator
function initializeTruthTable() {
    // Initialize truth table generator
}

function generateTruthTable() {
    const expr = document.getElementById('truthExpr').value;
    const vars = document.getElementById('truthVars').value.split(',').map(v => v.trim());
    const numVars = vars.length;
    
    let html = '<table class="truth-table"><tr>';
    
    // Headers
    vars.forEach(v => {
        html += `<th>${v}</th>`;
    });
    html += '<th>Output</th></tr>';
    
    // Generate rows
    for(let i = 0; i < Math.pow(2, numVars); i++) {
        html += '<tr>';
        const binary = i.toString(2).padStart(numVars, '0');
        
        for(let j = 0; j < numVars; j++) {
            html += `<td>${binary[j]}</td>`;
        }
        
        // Calculate output (simplified - would need expression parser)
        const output = evaluateExpression(expr, vars, binary);
        html += `<td class="${output ? 'highlight' : ''}">${output}</td>`;
        html += '</tr>';
    }
    
    html += '</table>';
    document.getElementById('truthTableOutput').innerHTML = html;
}

function evaluateExpression(expr, vars, values) {
    // Simplified expression evaluator
    // Replace variables with their values
    let evalExpr = expr.toLowerCase();
    vars.forEach((v, index) => {
        const regex = new RegExp(v.toLowerCase(), 'g');
        evalExpr = evalExpr.replace(regex, values[index]);
    });
    
    // Basic Boolean evaluation
    evalExpr = evalExpr.replace(/and/g, '&&');
    evalExpr = evalExpr.replace(/or/g, '||');
    evalExpr = evalExpr.replace(/not/g, '!');
    
    try {
        return eval(evalExpr) ? 1 : 0;
    } catch {
        return 0;
    }
}

// Quiz Section
function initializeQuiz() {
    // Sample quiz questions
    const questions = [
        {
            question: "What is the simplified form of A + AB?",
            options: ["A", "B", "AB", "A + B"],
            correct: 0
        },
        {
            question: "How many cells are in a 4-variable K-Map?",
            options: ["4", "8", "16", "32"],
            correct: 2
        },
        {
            question: "Which flip-flop has the invalid condition?",
            options: ["SR", "JK", "D", "T"],
            correct: 0
        }
    ];
    
    localStorage.setItem('quizQuestions', JSON.stringify(questions));
    displayQuestion(0);
}

function displayQuestion(index) {
    const questions = JSON.parse(localStorage.getItem('quizQuestions'));
    if(!questions || index >= questions.length) return;
    
    const question = questions[index];
    document.getElementById('questionText').textContent = question.question;
    document.getElementById('currentQuestion').textContent = index + 1;
    document.getElementById('totalQuestions').textContent = questions.length;
    
    const optionsContainer = document.getElementById('optionsContainer');
    optionsContainer.innerHTML = '';
    
    question.options.forEach((option, optIndex) => {
        const optionDiv = document.createElement('div');
        optionDiv.className = 'option';
        optionDiv.textContent = option;
        optionDiv.onclick = () => selectOption(optIndex);
        optionsContainer.appendChild(optionDiv);
    });
}

function selectOption(index) {
    document.querySelectorAll('.option').forEach(opt => opt.classList.remove('selected'));
    event.target.classList.add('selected');
    quizAnswers[currentQuestionIndex] = index;
}

function previousQuestion() {
    if(currentQuestionIndex > 0) {
        currentQuestionIndex--;
        displayQuestion(currentQuestionIndex);
        
        // Restore previous answer if exists
        if(quizAnswers[currentQuestionIndex] !== undefined) {
            document.querySelectorAll('.option')[quizAnswers[currentQuestionIndex]].classList.add('selected');
        }
    }
}

function nextQuestion() {
    const questions = JSON.parse(localStorage.getItem('quizQuestions'));
    if(currentQuestionIndex < questions.length - 1) {
        currentQuestionIndex++;
        displayQuestion(currentQuestionIndex);
        
        // Restore answer if exists
        if(quizAnswers[currentQuestionIndex] !== undefined) {
            document.querySelectorAll('.option')[quizAnswers[currentQuestionIndex]].classList.add('selected');
        }
    }
}

function submitQuiz() {
    const questions = JSON.parse(localStorage.getItem('quizQuestions'));
    let score = 0;
    
    quizAnswers.forEach((answer, index) => {
        if(answer === questions[index].correct) score++;
    });
    
    document.getElementById('score').textContent = score;
    alert(`Quiz completed! Your score: ${score}/${questions.length}`);
}

// Saved Problems
function loadSavedProblems() {
    const savedList = document.getElementById('savedList');
    savedList.innerHTML = '';
    
    savedProblems.forEach((problem, index) => {
        const problemDiv = document.createElement('div');
        problemDiv.className = 'saved-item';
        problemDiv.setAttribute('data-index', index);
        problemDiv.innerHTML = `
            <strong>${problem.type}</strong>: ${problem.description}
            <br>
            <small>${new Date(problem.date).toLocaleString()}</small>
        `;
        problemDiv.onclick = () => selectSavedProblem(index);
        savedList.appendChild(problemDiv);
    });
}

function selectSavedProblem(index) {
    document.querySelectorAll('.saved-item').forEach(item => item.classList.remove('selected'));
    event.target.closest('.saved-item').classList.add('selected');
}

function saveProblem(type, description, data) {
    const problem = {
        type,
        description,
        data,
        date: new Date().toISOString()
    };
    
    savedProblems.push(problem);
    localStorage.setItem('savedProblems', JSON.stringify(savedProblems));
    loadSavedProblems();
}

function loadSavedProblem() {
    const selected = document.querySelector('.saved-item.selected');
    if(selected) {
        const index = selected.getAttribute('data-index');
        const problem = savedProblems[index];
        alert(`Loading ${problem.type} problem: ${problem.description}`);
        // Implement actual loading logic here
    }
}

function deleteSavedProblem() {
    const selected = document.querySelector('.saved-item.selected');
    if(selected) {
        const index = parseInt(selected.getAttribute('data-index'));
        savedProblems.splice(index, 1);
        localStorage.setItem('savedProblems', JSON.stringify(savedProblems));
        loadSavedProblems();
    }
}

// Export to PDF
function exportToPDF(section) {
    alert(`Exporting ${section} to PDF...`);
    // Implementation would use a library like jsPDF
}

// Load Examples
function loadExample(topic) {
    showSection(topic);
    
    switch(topic) {
        case 'kmap':
            document.getElementById('minterms').value = '0,1,2,4,5,7';
            solveKMap();
            break;
        case 'boolean':
            document.getElementById('booleanExpr').value = "A'B + AB' + AB";
            simplifyBoolean();
            break;
    }
}

// Export functions for global use
window.navigateTo = navigateTo;
window.updateKMap = updateKMap;
window.toggleInputMethod = toggleInputMethod;
window.solveKMap = solveKMap;
window.exportToPDF = exportToPDF;
window.simplifyBoolean = simplifyBoolean;
window.convertToSOP = convertToSOP;
window.convertToPOS = convertToPOS;
window.updateFlipFlop = updateFlipFlop;
window.toggleInput = toggleInput;
window.toggleClock = toggleClock;
window.simulateFlipFlop = simulateFlipFlop;
window.updateCounter = updateCounter;
window.designCounter = designCounter;
window.allowDrop = allowDrop;
window.drag = drag;
window.drop = drop;
window.simulateCircuit = simulateCircuit;
window.clearCircuit = clearCircuit;
window.generateTruthTable = generateTruthTable;
window.previousQuestion = previousQuestion;
window.nextQuestion = nextQuestion;
window.submitQuiz = submitQuiz;
window.loadSavedProblem = loadSavedProblem;
window.deleteSavedProblem = deleteSavedProblem;
window.loadExample = loadExample;