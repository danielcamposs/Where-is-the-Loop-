import { iso2to3 } from "../data/iso2to3.js";
import { executeQuery } from "./dataLoader.js";
import { playCountryClickSound } from "./sound.js";

async function renderChart3(geoData, onCountryClick) {
  // Lista de países que devem mostrar o loop
  const countriesWithLoop = ['BRA', 'COL', 'ARG', 'ZAF', 'CHL', 'CRI', 'PER', 'URY', 'PHL', 'MEX'];
  // Para guardar o X vermelho de países sem loop
  let xMarkImg = {};
  const svg = d3.select("#chart3 svg");
  svg.selectAll("*").remove();

  if (d3.select("#selectedCountry").empty()) {
    d3.select("#chart3")
      .insert("div", ":first-child")
      .attr("id", "selectedCountry")
      .style("font-size", "16px")
      .style("margin-bottom", "10px")
      .style("font-weight", "bold")
      .text("Clique em um país para ver os detalhes");
  }

  const width = svg.node().clientWidth;
  const height = svg.node().clientHeight;

  const projection = d3.geoMercator().fitSize([width, height], geoData);
  const path = d3.geoPath().projection(projection);

  const validCountryCodes = new Set(geoData.features.map((f) => f.id));

  const iso3to2 = Object.fromEntries(
    Object.entries(iso2to3).map(([iso2, iso3]) => [iso3, iso2])
  );

 


  // Todos os países terão a mesma cor de fundo
  const backgroundColor = "#eee";

  const tooltip = d3.select("body").selectAll(".tooltip").data([null]).join("div")
    .attr("class", "tooltip")
    .style("position", "absolute")
    .style("padding", "6px 10px")
    .style("background", "white")
    .style("border", "1px solid #ccc")
    .style("border-radius", "4px")
    .style("font-size", "14px")
    .style("pointer-events", "none")
    .style("opacity", 0)
    .style("display", "none")
    .style("box-shadow", "0 2px 5px rgba(0,0,0,0.1)");

  let selected = { BRA: false, COL: false, ARG: false, ZAF: false, CHL: false, CRI: false, PER: false, URY: false, PHL: false, MEX: false };
  let loopImg = { BRA: null, COL: null, ARG: null, ZAF: null, CHL: null, CRI: null, PER: null, URY: null, PHL: null, MEX: null };
  // Adiciona um retângulo de fundo claro ao SVG
  svg.append("rect")
    .attr("x", 0)
    .attr("y", 0)
    .attr("width", width)
    .attr("height", height)
    .attr("fill", backgroundColor)
    .lower();

  svg.selectAll("path")
    .data(geoData.features)
    .join("path")
    .attr("d", path)
    .attr("fill", function(d) {
      if (selected[d.id]) {
        if (countriesWithLoop.includes(d.id)) {
          return '#00bf63';
        } else {
          return '#fff'; // fundo branco para destacar o X
        }
      }
      return '#ccc';
    })
    .attr("stroke", "#ccc")
    .attr("stroke-width", 0.5)
    .on("mouseover", function (event, d) {
      d3.select(this).attr("stroke", "#000").attr("stroke-width", 1.5);
      const countryName = d.properties.name || d.properties.ADMIN || "Desconhecido";
      tooltip
        .style("display", "block")
        .style("opacity", 1)
        .html(`<strong>${countryName}</strong>`)
        .style("left", event.pageX + 15 + "px")
        .style("top", event.pageY - 20 + "px");
    })
    .on("mousemove", event => {
      tooltip
        .style("left", event.pageX + 15 + "px")
        .style("top", event.pageY - 20 + "px");
    })
    .on("mouseout", function () {
      d3.select(this).attr("stroke", "#ccc").attr("stroke-width", 0.5);
      tooltip.style("opacity", 0).style("display", "none");
    })
    .on("click", function (event, d) {
      const iso3 = d.id;
      const iso2 = iso3to2[iso3] || iso3;
      const countryName = d.properties.name || d.properties.ADMIN || "Desconhecido";
  // Agora permite selecionar qualquer país
  if (validCountryCodes.has(iso3)) {
    const wasSelected = selected[iso3];
    selected[iso3] = !selected[iso3];
    // Toca o som apenas ao selecionar (ficar verde) um país com loop
    if (!wasSelected && selected[iso3] && countriesWithLoop.includes(iso3)) {
      playCountryClickSound();
    }
    // Atualiza as cores dos países
    svg.selectAll("path")
      .attr("fill", function(d) {
        if (selected[d.id]) {
          if (countriesWithLoop.includes(d.id)) {
            return '#00bf63';
          } else {
            return '#fff';
          }
        }
        return backgroundColor;
      });

    // Remove imagem anterior se existir
    if (loopImg[iso3]) {
      loopImg[iso3].remove();
      loopImg[iso3] = null;
    }
    if (xMarkImg[iso3]) {
      xMarkImg[iso3].remove();
      xMarkImg[iso3] = null;
    }

    if (selected[iso3]) {
      const feature = geoData.features.find(f => f.id === iso3);
      if (feature) {
        const centroid = path.centroid(feature);
        if (countriesWithLoop.includes(iso3)) {
          // ...logo do loop...
          let logoWidth = 25;
          let logoHeight = 25;
          if (iso3 === 'COL') {
            logoWidth = 15;
            logoHeight = 15;
          }
          let offsetX = 0;
          if (iso3 === 'BRA') {
            offsetX = 6;
          }
          let extraClass = '';
          if (iso3 === 'ARG') {
            extraClass = ' loop-logo-ARG';
          } else if (iso3 === 'ZAF') {
            extraClass = ' loop-logo-ZAF';
            logoWidth = 18;
            logoHeight = 18;
          } else if (iso3 === 'CHL') {
            extraClass = ' loop-logo-CHL';
          } else if (iso3 === 'CRI') {
            extraClass = ' loop-logo-CRI';
            logoWidth = 7;
            logoHeight = 7;
          } else if (iso3 === 'COL') {
            extraClass = ' loop-logo-COL';
          } else if (iso3 === 'PER') {
            extraClass = ' loop-logo-PER';
          } else if (iso3 === 'URY') {
            extraClass = ' loop-logo-URY';
          } else if (iso3 === 'PHL') {
            extraClass = ' loop-logo-PHL';
          } else if (iso3 === 'MEX') {
            extraClass = ' loop-logo-MEX';
          }
          loopImg[iso3] = svg.append("image")
            .attr("xlink:href", "loop-sem-fundo.png")
            .attr("width", logoWidth)
            .attr("height", logoHeight)
            .attr("x", centroid[0] - logoWidth / 2 + offsetX)
            .attr("y", centroid[1] - logoHeight / 2)
            .attr("id", `loop-logo-img-${iso3}`)
            .attr("class", `loop-logo loop-logo-${iso3}${extraClass}`)
            .on("click", function(e) {
              if (iso3 === 'CRI' || iso3 === 'URY' || iso3 === 'PHL') {
                selected[iso3] = false;
                if (loopImg[iso3]) {
                  loopImg[iso3].remove();
                  loopImg[iso3] = null;
                }
                svg.selectAll("path")
                  .attr("fill", function(d) {
                    if (selected[d.id]) {
                      if (countriesWithLoop.includes(d.id)) {
                        return '#00bf63';
                      } else {
                        return '#fff';
                      }
                    }
                    return backgroundColor;
                  });
                d3.select("#selectedCountry").text("Clique em um país para ver os detalhes");
                if (typeof onCountryClick === "function") {
                  onCountryClick(iso2);
                }
                e.stopPropagation();
              }
            });
        } else {
          // Adiciona X vermelho com evento de clique para desmarcar
          let xOffset = 0;
          let yOffset = 0;
          if (iso3 === 'USA') {
            xOffset = 30; // mais para a direita
            yOffset = 20; // mais para baixo
          }
          xMarkImg[iso3] = svg.append("g")
            .attr("id", `x-mark-${iso3}`)
            .attr("class", "x-mark-country")
            .attr("transform", `translate(${centroid[0] + xOffset},${centroid[1] + yOffset})`)
            .style("cursor", "pointer")
            .on("click", function(e) {
              selected[iso3] = false;
              if (xMarkImg[iso3]) {
                xMarkImg[iso3].remove();
                xMarkImg[iso3] = null;
              }
              svg.selectAll("path")
                .attr("fill", function(d) {
                  if (selected[d.id]) {
                    if (countriesWithLoop.includes(d.id)) {
                      return '#00bf63';
                    } else {
                      return '#fff';
                    }
                  }
                  return backgroundColor;
                });
              d3.select("#selectedCountry").text("Clique em um país para ver os detalhes");
              if (typeof onCountryClick === "function") {
                onCountryClick(iso2);
              }
              e.stopPropagation();
            });
          xMarkImg[iso3].append("line")
            .attr("x1", -10).attr("y1", -10)
            .attr("x2", 10).attr("y2", 10)
            .attr("stroke", "#d32f2f")
            .attr("stroke-width", 4)
            .attr("stroke-linecap", "round");
          xMarkImg[iso3].append("line")
            .attr("x1", 10).attr("y1", -10)
            .attr("x2", -10).attr("y2", 10)
            .attr("stroke", "#d32f2f")
            .attr("stroke-width", 4)
            .attr("stroke-linecap", "round");
        }
      }
    }
  }
      d3.select("#selectedCountry").text(`País selecionado: ${countryName} (${iso2})`);
      if (typeof onCountryClick === "function") {
        onCountryClick(iso2);
      }
    });

  // Legenda removida, pois todos os países têm a mesma cor
}

export { renderChart3 };
