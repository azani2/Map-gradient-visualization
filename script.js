function addCityLabels() {
    const table = document.querySelector(".tableizer-table");
    const rows = table.querySelectorAll("tbody tr");
    const svg = document.getElementById("bgmap");

    rows.forEach((row, index) => {
        const cells = row.querySelectorAll("td");
        const cityName = cells[0].innerText.trim();
        const pathId = cells[3].innerText.trim();
        const pathElement = document.getElementById(pathId);

        if (pathElement && cityName) {
            const bbox = pathElement.getBBox();
            let x = bbox.x + bbox.width / 2;
            let y = bbox.y + bbox.height / 2;

            if (pathId === "BG-22") { y -= 35; x += 10; } //Malko murdame Sofia stolica
            if (pathId === "BG-10") { y += 20; } //Malko murdame Kyustendil

            const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
            text.setAttribute("x", x);
            text.setAttribute("y", y);
            text.setAttribute("class", "city-label");
            text.textContent = cityName;
            svg.appendChild(text);
        }
    });
}

document.addEventListener("DOMContentLoaded", function() {
    const btn = document.getElementById('applyGradient');
    const startInput = document.getElementById('colorStart');
    const endInput = document.getElementById('colorEnd');
    const table = document.querySelector(".tableizer-table");
    const svgPaths = document.querySelectorAll("#bgmap path");

    function hexToRgb(hex) {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16)
        } : null;
    }

    function updateMapColors() {
        const startHex = startInput.value || '#FF1B6B';
        const endHex = endInput.value || '#45CAFF';
        const startColor = hexToRgb(startHex);
        const endColor = hexToRgb(endHex);

        if (!startColor || !endColor) {
            alert("Please enter valid Hex color codes like #FF1B6B");
            return;
        }

        const rows = table.querySelectorAll("tbody tr");
        const data = [];

        rows.forEach((rows, index) => {
            if (index === 0) return;

            const cells = rows.querySelectorAll("td");
            if (cells.length < 4) return;

            const rawValue = cells[1].innerText.trim();
            const pathId = cells[3].innerText.trim();

            if (rawValue === '..' || rawValue === '-' || rawValue === '') return;

            const numericValue = parseFloat(rawValue.replace(/\s/g, '').replace(',', '.'));
            
            if (!isNaN(numericValue)) {
                data.push({ pathId, value: numericValue });
            }
        });

        if (data.length === 0) return;

        const values = data.map(d => d.value);
        const minValue = Math.min(...values);
        const maxValue = Math.max(...values);
        const range = maxValue - minValue;

        data.forEach(item => {
            const pathElement = document.getElementById(item.pathId);
            if (pathElement) {
                let intensity = range === 0 ? 0.5 : (item.value - minValue) / range;

                const r = Math.round(startColor.r + intensity * (endColor.r - startColor.r));
                const g = Math.round(startColor.g + intensity * (endColor.g - startColor.g));
                const b = Math.round(startColor.b + intensity * (endColor.b - startColor.b));
                const color = `rgb(${r}, ${g}, ${b})`;

                pathElement.setAttribute("fill", color);
                pathElement.style.transition = "fill 0.5s ease";
            }
        });
    }

    btn.addEventListener("click", updateMapColors);
    updateMapColors();
    addCityLabels();
});