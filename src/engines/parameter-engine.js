// Pure scene calculators: controls never write directly to charts or formulas.
// Additional scenes register a calculator without changing the common UI pipeline.
const round = value => {
  const result = Number(value.toFixed(3));
  return Object.is(result, -0) ? 0 : result;
};
const latexNumber = value => String(round(value));

export function calculatePassiveRotation(_data, { angle }) {
  const radians = angle * Math.PI / 180;
  const c = Math.cos(radians);
  const s = Math.sin(radians);
  // Fixed world vector v=(1,0), rotating basis e1=(cos,sin), e2=(-sin,cos).
  // Coordinates in that basis are T(theta)^T v=(cos,-sin), NOT T(theta)v.
  const unitX = [c, s];
  const unitY = [-s, c];
  const components = [c, -s];
  const origin = { x: 200, y: 145 };
  const scale = 110;
  const point = ([x, y]) => ({ x: origin.x + scale * x, y: origin.y - scale * y });
  const vectorTip = point([1, 0]);
  const xFoot = point([c * c, c * s]);
  const yFoot = point([s * s, -s * c]);
  const numericMatrix = `\\begin{pmatrix}${latexNumber(c)}&${latexNumber(s)}\\\\${latexNumber(-s)}&${latexNumber(c)}\\end{pmatrix}`;
  return {
    angle, radians, cosine: c, sine: s, origin, scale, unitX, unitY,
    vectorTip, xFoot, yFoot, components, matrix: [[c, s], [-s, c]],
    dot: unitX[0] * unitY[0] + unitX[1] * unitY[1],
    worldLength: 1, coordinateLength: Math.hypot(...components),
    formulas: {
      core: `\\boldsymbol{v}'=T(${angle}^{\\circ})^{\\mathsf T}\\boldsymbol{v}=${numericMatrix}\\boldsymbol{v}`,
      full: `T(\\theta)=\\begin{pmatrix}\\cos\\theta&-\\sin\\theta\\\\\\sin\\theta&\\cos\\theta\\end{pmatrix},\\quad
        T(\\theta)^{\\mathsf T}T(\\theta)=I,\\quad
        \\boldsymbol{v}'=T(${angle}^{\\circ})^{\\mathsf T}\\boldsymbol{v}
        =${numericMatrix}\\begin{pmatrix}1\\\\0\\end{pmatrix}
        =\\begin{pmatrix}${latexNumber(c)}\\\\${latexNumber(-s)}\\end{pmatrix}`
    },
    readout: `θ=${angle}° · cosθ=${latexNumber(c)} · sinθ=${latexNumber(s)} · v′=(${latexNumber(c)}, ${latexNumber(-s)}) · ‖v‖=${round(Math.hypot(...components))}`
  };
}

export function calculateThresholdView(data, { threshold }) {
  const rows = data.chart_series.map(row => ({
    name: row.name, value: row.value, selected: row.value >= threshold
  }));
  const selectedCount = rows.filter(row => row.selected).length;
  return {
    threshold, rows, selectedCount,
    formulas: {
      core: `\\mathbf{1}[x_i\\geq ${latexNumber(threshold)}],\\quad n_{\\mathrm{selected}}=${selectedCount}/${rows.length}`,
      full: `\\text{仅筛选展示：}\\quad \\mathbf{1}[x_i\\geq t],\\quad t=${latexNumber(threshold)},\\quad
        (x_1,x_2,x_3)=(${rows.map(row => row.value).join(",")}),\\quad n_{\\mathrm{selected}}=${selectedCount}/${rows.length}`
    },
    readout: `阈值 ${threshold} · 符合条件 ${selectedCount}/${rows.length} · 原始示意柱值不变`
  };
}

export function calculateRotationLoadings(data, { angle }) {
  const radians = angle * Math.PI / 180;
  const cosine = Math.cos(radians);
  const sine = Math.sin(radians);
  const points = data.points.map(point => ({
    ...point,
    transformed: [point.x * cosine + point.y * sine, -point.x * sine + point.y * cosine],
    normSquared: point.x ** 2 + point.y ** 2
  }));
  return {
    angle, radians, cosine, sine, points,
    axes: [[cosine, sine], [-sine, cosine]],
    orthogonality: cosine * -sine + sine * cosine,
    formulas: {
      core: "B=A T(\\theta),\\quad T^{\\mathsf T}T=I",
      full: `T(\\theta)=\\begin{pmatrix}\\cos\\theta&-\\sin\\theta\\\\\\sin\\theta&\\cos\\theta\\end{pmatrix},
        \\quad B=A T(\\theta),\\; T^{\\mathsf T}T=I,\\; BB^{\\mathsf T}=AA^{\\mathsf T}`
    },
    readout: `θ=${angle}° · A₁=(0.75,0.25) → B₁=(${latexNumber(points[0].transformed[0])}, ${latexNumber(points[0].transformed[1])}) · h₁²=${latexNumber(points[0].normSquared)}`
  };
}

export function calculateStandardization(data, _state = {}) {
  const rows = data.rows.map(row => row.map((value, index) => {
    const mean = data.stats[index].mean;
    const sd = data.stats[index].sd;
    return { raw: value, centered: value - mean, z: (value - mean) / sd };
  }));
  const event = data.distribution_event ?? 0;
  const distribution = data.distribution_values.map(value => ({
    raw: value,
    centered: value - data.stats[event].mean,
    z: (value - data.stats[event].mean) / data.stats[event].sd
  }));
  const zColumns = data.stats.map((_, index) => rows.map(row => row[index].z));
  const means = zColumns.map(column => column.reduce((sum, value) => sum + value, 0) / column.length);
  const variances = zColumns.map(column => column.reduce((sum, value) => sum + (value - column.reduce((a, b) => a + b, 0) / column.length) ** 2, 0) / (column.length - 1));
  const current = data.stats[event];
  return {
    rows, distribution, means, variances, event,
    formulas: {
      core: `z_{ij}=\\frac{x_{ij}-\\bar x_j}{s_j},\\quad \\bar x_{100}=${latexNumber(current.mean)},\\; s_{100}=${latexNumber(current.sd)}`,
      full: `\\bar x_j=\\frac1{55}\\sum_{i=1}^{55}x_{ij},\\quad
        s_j^2=\\frac1{54}\\sum_{i=1}^{55}(x_{ij}-\\bar x_j)^2,\\quad
        z_{ij}=\\frac{x_{ij}-\\bar x_j}{s_j};\\qquad
        \\overline{z_{100}}=${latexNumber(means[event])},\\; s^2_{z,100}=${latexNumber(variances[event])}`
    },
    readout: `100m：均值 ${latexNumber(current.mean)} s · 样本标准差 ${latexNumber(current.sd)} s · 标准化后均值 ${latexNumber(means[event])} · 方差 ${latexNumber(variances[event])}`
  };
}

export function calculateFactorModel(data, { loading = data.parameter_defaults.loading } = {}) {
  const L = data.fixed_loadings.map((row, index) => [index === 0 ? loading : row[0], row[1]]);
  const communalities = L.map(row => row.reduce((sum, value) => sum + value * value, 0));
  const uniqueness = communalities.map(value => 1 - value);
  const R = L.map((row, i) => L.map((other, j) =>
    row.reduce((sum, value, k) => sum + value * other[k], 0) + (i === j ? uniqueness[i] : 0)));
  return {
    L, communalities, uniqueness, R, loading,
    formulas: {
      core: "X=LF+\\varepsilon,\\quad R=LL^{\\mathsf T}+\\Psi",
      full: "E(F)=E(\\varepsilon)=0,\\;\\operatorname{Cov}(F)=I,\\;\\operatorname{Cov}(F,\\varepsilon)=0,\\;\\Psi=\\operatorname{diag}(1-h_i^2),\\;h_i^2=\\sum_j l_{ij}^2,\\;R=LL^{\\mathsf T}+\\Psi"
    },
    readout: `教学载荷 ${loading.toFixed(2)} · h₁²=${communalities[0].toFixed(3)} · ψ₁=${uniqueness[0].toFixed(3)} · r₁₂=${R[0][1].toFixed(3)}`
  };
}

// Deterministic orthogonal teaching vectors: the sample Pearson coefficient is exactly rho.
export function calculateCorrelationTeaching(data, { rho = data.parameter_defaults.rho } = {}) {
  const n = 32;
  const center = values => {
    const mean = values.reduce((sum, value) => sum + value, 0) / n;
    return values.map(value => value - mean);
  };
  const dot = (a, b) => a.reduce((sum, value, index) => sum + value * b[index], 0);
  const norm = values => {
    const length = Math.sqrt(dot(values, values) / (n - 1));
    return values.map(value => value / length);
  };
  const x = norm(center(Array.from({ length: n }, (_, i) => Math.sin(i * 2.17) + .45 * Math.cos(i * .91))));
  const raw = center(Array.from({ length: n }, (_, i) => Math.cos(i * 1.73)));
  const projection = dot(x, raw) / dot(x, x);
  const orthogonal = norm(raw.map((value, i) => value - projection * x[i]));
  const y = x.map((value, i) => rho * value + Math.sqrt(1 - rho * rho) * orthogonal[i]);
  const covariance = dot(x, y) / (n - 1);
  const sx = Math.sqrt(dot(x, x) / (n - 1));
  const sy = Math.sqrt(dot(y, y) / (n - 1));
  return {
    rho, x, y, covariance, sx, sy, product: x.map((value, i) => value * y[i]),
    formulas: {
      core: `r=\\frac{\\operatorname{Cov}(X,Y)}{s_Xs_Y}=${latexNumber(covariance / (sx * sy))}`,
      full: `\\bar x=\\bar y=0,\\quad s_X=s_Y=1,\\quad
        \\operatorname{Cov}(X,Y)=\\frac{1}{31}\\sum_{i=1}^{32}(x_i-\\bar x)(y_i-\\bar y)
        =${latexNumber(covariance)},\\quad r=${latexNumber(covariance / (sx * sy))};\\;\\text{教学模拟，非原始运动员数据}`
    }
  };
}

export function calculateEigenRetention(data, { retained = data.parameter_defaults.retained } = {}) {
  const eigenvalues = data.independent_eigenvalues;
  const trace = eigenvalues.reduce((sum, value) => sum + value, 0);
  const selected = eigenvalues.slice(0, retained).reduce((sum, value) => sum + value, 0);
  return {
    retained, eigenvalues, trace, selected, share: selected / trace,
    formulas: {
      core: `R\\boldsymbol v_i=\\lambda_i\\boldsymbol v_i,\\quad \\frac{\\sum_{i=1}^{${retained}}\\lambda_i}{10}=${latexNumber(100 * selected / trace)}\\%`,
      full: `R=V\\Lambda V^{\\mathsf T},\\quad \\sum_{i=1}^{10}\\lambda_i=\\operatorname{tr}(R)=10,\\quad
        \\#\\{\\lambda_i>1\\}=3,\\quad \\sum_{i=1}^{${retained}}\\lambda_i/10=${latexNumber(100 * selected / trace)}\\%`
    }
  };
}

export function calculateVarianceTeaching(data, { loading = data.parameter_defaults.loading } = {}) {
  const loadings = [loading, ...data.fixed_loadings];
  const squared = loadings.map(value => value ** 2);
  const communality = squared.reduce((sum, value) => sum + value, 0);
  const uniqueness = 1 - communality;
  return {
    loading, loadings, squared, communality, uniqueness,
    formulas: {
      core: `h^2=${loadings.map(value => `${latexNumber(value)}^2`).join("+")}=${latexNumber(communality)},\\quad\\psi=1-h^2=${latexNumber(uniqueness)}`,
      full: `\\operatorname{Var}(X_i)=1,\\quad \\operatorname{Cov}(F)=I,\\quad h_i^2=\\sum_{k=1}^3b_{ik}^2=${latexNumber(communality)},\\quad\\psi_i=1-h_i^2=${latexNumber(uniqueness)};\\;\\text{教学模拟，不是报告载荷}`
    }
  };
}

export function calculateKmoTeaching(data, { teaching_t = data.parameter_defaults.teaching_t } = {}) {
  const partial = teaching_t / (1 + teaching_t);
  const sumR2 = 3 * teaching_t ** 2;
  const sumQ2 = 3 * partial ** 2;
  // At t=0 the ratio is 0/0; report undefined rather than silently assigning .5.
  const kmo = sumR2 + sumQ2 > 0 ? sumR2 / (sumR2 + sumQ2) : null;
  const simulation = [[1, teaching_t, teaching_t], [teaching_t, 1, teaching_t],
    [teaching_t, teaching_t, 1]];
  return {
    teaching_t, partial, sumR2, sumQ2, kmo, simulation,
    real: data.independent_kmo,
    formulas: {
      core: `\\mathrm{KMO}=\\frac{\\sum_{i<j}r_{ij}^2}{\\sum_{i<j}r_{ij}^2+\\sum_{i<j}q_{ij}^2}${kmo === null ? "\\quad\\text{模拟 t=0 时未定义}" : `=${latexNumber(kmo)}\\quad\\text{（教学模拟）}`}`,
      full: `q_{ij}=-\\frac{(R^{-1})_{ij}}{\\sqrt{(R^{-1})_{ii}(R^{-1})_{jj}}},\\quad\\mathrm{KMO}_{\\mathrm{Excel}}=\\frac{${latexNumber(data.independent_sum_r2)}}{${latexNumber(data.independent_sum_r2)}+${latexNumber(data.independent_sum_q2)}}=${latexNumber(data.independent_kmo)}\\;\\text{（独立复算）}`
    }
  };
}

export function calculateUnitScaling(data, { scale = 1 } = {}) {
  const stats = data.units;
  return {
    scale,
    sd100: stats.m100_seconds_sd,
    sdMarathon: stats.marathon_minutes_sd * scale,
    covariance: stats.sample_covariance_seconds_minutes * scale,
    correlation: stats.correlation,
    formulas: {
      core: "\\operatorname{Cov}(X,cY)=c\\operatorname{Cov}(X,Y)",
      full: `s_{cY}=c s_Y=${latexNumber(stats.marathon_minutes_sd * scale)},\\quad
        \\operatorname{Cov}(X,cY)=${latexNumber(stats.sample_covariance_seconds_minutes * scale)},\\quad
        r(X,cY)=\\frac{c\\operatorname{Cov}(X,Y)}{s_X(cs_Y)}=${latexNumber(stats.correlation)}`
    }
  };
}

export function calculateRankingModel(data, { w = data.parameter_defaults.w, share = data.parameter_defaults.share } = {}) {
  const weights = data.events.map((_, index) => index < 3 ? share / 3 : (1 - share) / 4);
  const normalized = country => country.values.map((value, index) => value / data.scale_means[index]);
  const score = country => normalized(country).reduce((sum, value, index) => sum + weights[index] * value, 0);
  const usa = data.countries.usa, dprk = data.countries.dprkorea;
  const usaScore = score(usa), dprkScore = score(dprk);
  const z = data.negative_example.z;
  const negativeScores = z.map(value => w * value);
  const monotone = usa.values.every((value, index) => value < dprk.values[index]);
  const differences = [0, .25, .5, .75, 1].map(value => {
    const testWeights = data.events.map((_, index) => index < 3 ? value / 3 : (1 - value) / 4);
    return testWeights.reduce((sum, weight, index) => sum + weight * (usa.values[index] - dprk.values[index]) / data.scale_means[index], 0);
  });
  return {
    w, share, weights, normalized, usaScore, dprkScore, scoreDifference: usaScore - dprkScore,
    negativeScores, monotone, differences, z,
    inverse: data.negative_example.inverse,
    B: data.negative_example.B,
    W: data.negative_example.W,
    formulas: {
      core: `W=R^{-1}B,\\quad S=\\sum_{j=1}^{7}\\omega_j\\frac{x_j}{c_j}`,
      full: `W=R^{-1}B=\\begin{pmatrix}2.778&-2.222\\\\-2.222&2.778\\end{pmatrix}
        \\begin{pmatrix}0.9\\\\0.6\\end{pmatrix}
        =\\begin{pmatrix}${latexNumber(data.negative_example.W[0])}\\\\${latexNumber(data.negative_example.W[1])}\\end{pmatrix};\\qquad
        \\omega_j\\ge 0,\\;\\sum\\omega_j=1,\\quad
        S=\\sum_{j=1}^{7}\\omega_j\\frac{x_j}{c_j}`
    },
    readout: `教学 w=${latexNumber(w)} · 短跑份额 ${Math.round(share * 100)}% · 美国 S=${latexNumber(usaScore)} · 朝鲜 S=${latexNumber(dprkScore)} · 差值 ${latexNumber(usaScore - dprkScore)}`
  };
}

export function calculateScoreProduct(data, { w1 = data.parameter_defaults.w1 } = {}) {
  const terms = data.z_row.map((z, index) => ({
    index, z, w: index === 0 ? w1 : data.w_column[index],
    product: z * (index === 0 ? w1 : data.w_column[index])
  }));
  let running = 0;
  for (const term of terms) { running += term.product; term.running = running; }
  const total = running;
  return {
    terms, total, w1, dimensions: { z: [55, 7], w: [7, 2], f: [55, 2] },
    formulas: {
      core: "F=ZW,\\quad f_{\\mathrm{sim}}=\\sum_{j=1}^{3}z_jw_j",
      steps: [
        "Z_{55\\times7}W_{7\\times2}\\longrightarrow F_{55\\times2}",
        "\\boldsymbol z_i=(z_1,z_2,z_3),\\quad\\boldsymbol w_k=(w_1,w_2,w_3)^{\\mathsf T}",
        "p_j=z_jw_j,\\quad j=1,2,3",
        "f_{\\mathrm{sim}}=p_1+p_2+p_3",
        `f_{\\mathrm{sim}}=(${latexNumber(terms[0].z)})(${latexNumber(w1)})${terms.slice(1).map(t => t.product < 0 ? latexNumber(t.product) : `+${latexNumber(t.product)}`).join("")}=${latexNumber(total)}`
      ],
      full: `F_{55\\times2}=Z_{55\\times7}W_{7\\times2},\\quad
         f_{ik}=\\sum_{j=1}^{7}z_{ij}w_{jk};\\qquad
         f_{\\mathrm{sim}}=\\underbrace{(${latexNumber(terms[0].z)})(${latexNumber(w1)})${terms.slice(1).map(t => t.product < 0 ? latexNumber(t.product) : `+${latexNumber(t.product)}`).join("")}}_{\\text{三项教学模拟}}=${latexNumber(total)}`
    },
    readout: "原实验得分系数 fa$weights：待核实 · 本页三项算例非真实国家得分"
  };
}

const calculators = new Map([
  ["passive-rotation", calculatePassiveRotation],
  ["threshold-view", calculateThresholdView],
  ["rotation-loadings", calculateRotationLoadings],
  ["score-product", calculateScoreProduct],
  ["standardization", calculateStandardization],
  ["factor-model-demo", calculateFactorModel],
  ["correlation-teaching", calculateCorrelationTeaching],
  ["eigen-retention", calculateEigenRetention],
  ["variance-teaching", calculateVarianceTeaching],
  ["kmo-teaching", calculateKmoTeaching],
  ["unit-scaling", calculateUnitScaling],
  ["ranking-model", calculateRankingModel]
]);
export function calculateScene(scene, data, state) {
  if (!scene.calculator) return null;
  const calculator = calculators.get(scene.calculator);
  if (!calculator) throw new Error(`Unknown scene calculator: ${scene.calculator}`);
  return calculator(data, state);
}
