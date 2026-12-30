function getInput() {

    let blocks = document.getElementById("blocks")
        .value.split(",").map(x => Number(x.trim()));

    let processes = document.getElementById("processes")
        .value.split(",").map(x => Number(x.trim()));

    if (
        blocks.length === 0 ||
        processes.length === 0 ||
        blocks.length > 20 ||
        processes.length > 20 ||
        blocks.some(x => !Number.isSafeInteger(x) || x <= 0) ||
        processes.some(x => !Number.isSafeInteger(x) || x <= 0)
    ) {
        throw new Error("Enter 1-20 positive whole numbers separated by commas.");
    }

    return { blocks, processes };
}


// Memory Allocation Algorithm

function allocate(blocks, processes, type) {

    let used = Array(blocks.length).fill(false);

    let allocation = Array(processes.length).fill(-1);

    let fragment = Array(processes.length).fill(0);

    for (let i = 0; i < processes.length; i++) {

        let selected = -1;

        for (let j = 0; j < blocks.length; j++) {

            if (!used[j] && blocks[j] >= processes[i]) {

                if (type === "first") {
                    selected = j;
                    break;
                }

                if (selected === -1) {
                    selected = j;
                }

                else if (
                    type === "best" &&
                    blocks[j] < blocks[selected]
                ) {
                    selected = j;
                }

                else if (
                    type === "worst" &&
                    blocks[j] > blocks[selected]
                ) {
                    selected = j;
                }
            }
        }

        if (selected !== -1) {

            allocation[i] = selected;

            used[selected] = true;

            fragment[i] = blocks[selected] - processes[i];
        }
    }

    let total = fragment.reduce((sum, value) => sum + value, 0);

    let count = allocation.filter(x => x !== -1).length;

    return {
        allocation,
        fragment,
        total,
        count
    };
}


// Run Selected Allocation Technique

function runAllocation(type) {

    try {

        document.getElementById("error").innerText = "";

        let { blocks, processes } = getInput();

        let result = allocate(blocks, processes, type);

        displayMemory(blocks, processes, result);

        displayTable(processes, result);

        displayStatistics(processes, result);

    }

    catch (error) {

        document.getElementById("error").innerText =
            error.message;
    }
}


// Display Memory Blocks

function displayMemory(blocks, processes, result) {

    let html = "";

    blocks.forEach((size, j) => {

        let index = result.allocation.indexOf(j);

        html += `
            <div class="memory">

                <div class="block-label">
                    Memory Block ${j + 1} (${size} KB)
                </div>
        `;

        if (index !== -1) {

            html += `
                <div class="allocated">
                    Process P${index + 1} Allocated
                    (${processes[index]} KB)
                </div>

                <div class="unused">
                    Unused Memory:
                    ${result.fragment[index]} KB
                </div>
            `;

        }

        else {

            html += `
                <div class="free-block">
                    Entire Block Free: ${size} KB
                </div>
            `;

        }

        html += `</div>`;

    });

    document.getElementById("memory").innerHTML = html;
}


// Display Allocation Table

function displayTable(processes, result) {

    let html = "";

    result.allocation.forEach((block, i) => {

        html += `
            <tr>
                <td>P${i + 1}</td>

                <td>${processes[i]} KB</td>

                <td>
                    ${
                        block === -1
                        ? '<span class="not-allocated">Not Allocated</span>'
                        : "B" + (block + 1)
                    }
                </td>

                <td>
                    ${block === -1 ? "-" : result.fragment[i] + " KB"}
                </td>
            </tr>
        `;

    });

    document.getElementById("result").innerHTML = html;
}


// Display Statistics

function displayStatistics(processes, result) {

    document.getElementById("allocated").innerText =
        result.count + " / " + processes.length;

    document.getElementById("notAllocated").innerText =
        processes.length - result.count;

    document.getElementById("fragmentation").innerText =
        result.total + " KB";

    let percentage =
        (result.count / processes.length) * 100;

    document.getElementById("success").innerText =
        Math.round(percentage) + "%";
}


// Compare All Three Techniques

function compareAll() {

    try {

        document.getElementById("error").innerText = "";

        let { blocks, processes } = getInput();

        let techniques = ["first", "best", "worst"];

        let names = ["First Fit", "Best Fit", "Worst Fit"];

        let html = `
            <table>

                <thead>
                    <tr>
                        <th>Technique</th>
                        <th>Allocated</th>
                        <th>Not Allocated</th>
                        <th>Fragmentation</th>
                    </tr>
                </thead>

                <tbody>
        `;

        techniques.forEach((type, i) => {

            let result = allocate(blocks, processes, type);

            html += `
                <tr>
                    <td>${names[i]}</td>

                    <td>${result.count}</td>

                    <td>
                        ${processes.length - result.count}
                    </td>

                    <td>${result.total} KB</td>
                </tr>
            `;

        });

        html += `
                </tbody>
            </table>
        `;

        document.getElementById("comparison").innerHTML = html;

    }

    catch (error) {

        document.getElementById("error").innerText =
            error.message;
    }
}


// Display First Fit when webpage opens

runAllocation("first");