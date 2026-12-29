import React from 'react';
import {
  computeAirwayBoyleCurve,
  type AirwayOutput,
  type AirwayParams,
} from '../engines/airway';
import { hillSaturation, type AlveolusOutput } from '../engines/alveolus';
import {
  computeMonroKellieCurve,
  type BrainOutput,
  type BrainParams,
} from '../engines/brain';
import {
  computeAnaphylaxisCurve,
  type ImmuneOutput,
  type ImmuneParams,
} from '../engines/immune';
import {
  computeEpleyTrajectory,
  type EarOutput,
  type EarParams,
} from '../engines/ear';
import {
  computeIopByLight,
  type EyeOutput,
  type EyeParams,
} from '../engines/eye';
import {
  computeSupplyDemandCurve,
  type HeartOutput,
  type HeartParams,
} from '../engines/heart';
import {
  computeGshByDose,
  type LiverOutput,
  type LiverParams,
} from '../engines/liver';
import { computeGlucoseTitration, type NephronOutput, type NephronParams } from '../engines/nephron';
import {
  computeEvapByHumidity,
  type SkinOutput,
  type SkinParams,
} from '../engines/skin';
import {
  computeRefluxByPosture,
  type StomachOutput,
  type StomachParams,
  type StomachPosture,
} from '../engines/stomach';
import {
  computeVeinStasisCurve,
  type VeinOutput,
  type VeinParams,
} from '../engines/vein';
import {
  computeDiscPressureCurve,
  type SpineOutput,
  type SpineParams,
} from '../engines/spine';
import {
  computeThyroidFeedbackCurve,
  type ThyroidOutput,
  type ThyroidParams,
} from '../engines/thyroid';
import {
  DEFAULT_TOOTH_PARAMS,
  computeStephanCurve,
  simulateTooth,
  type ToothOutput,
  type ToothParams,
} from '../engines/tooth';
import {
  DEFAULT_TUMOR_PARAMS,
  computeTumorProgressionCurve,
  simulateTumor,
  type TumorOutput,
  type TumorParams,
} from '../engines/tumor';
import {
  DEFAULT_PANCREAS_PARAMS,
  computePancreasGlucoseCurve,
  simulatePancreas,
  type PancreasOutput,
  type PancreasParams,
} from '../engines/pancreas';
import {
  DEFAULT_PELVIS_MALE_PARAMS,
  computeSalvageByHours,
  simulatePelvisMale,
  type PelvisMaleOutput,
  type PelvisMaleParams,
} from '../engines/pelvisMale';
import {
  DEFAULT_PELVIS_FEMALE_PARAMS,
  computeBleedTrajectory,
  simulatePelvisFemale,
  type PelvisFemaleOutput,
  type PelvisFemaleParams,
} from '../engines/pelvisFemale';
import {
  DEFAULT_GALLBLADDER_PARAMS,
  computeGallbladderSaturationCurve,
  simulateGallbladder,
  type GallbladderOutput,
  type GallbladderParams,
} from '../engines/gallbladder';
import {
  DEFAULT_KNEE_PARAMS,
  URATE_SOLUBILITY_THRESHOLD_UMOLL,
  buildKneeLoadUrateCurve,
  simulateKnee,
  type KneeOutput,
  type KneeParams,
} from '../engines/knee';
import {
  DEFAULT_COLON_PARAMS,
  buildColonAbsorptionCurve,
  simulateColon,
  type ColonOutput,
  type ColonParams,
} from '../engines/colon';
import {
  DEFAULT_SINUS_PARAMS,
  buildSinusDrainageCurve,
  simulateSinus,
  type SinusOutput,
  type SinusParams,
} from '../engines/sinus';
import {
  DEFAULT_BLADDER_PARAMS,
  computeBladderComplianceCurve,
  simulateBladder,
  type BladderOutput,
  type BladderParams,
} from '../engines/bladder';
import {
  DEFAULT_BONE_PARAMS,
  computeBoneStrengthCurve,
  simulateBone,
  type BoneOutput,
  type BoneParams,
} from '../engines/bone';
import {
  DEFAULT_MUSCLE_PARAMS,
  computeMuscleRecoveryCurve,
  simulateMuscle,
  type MuscleOutput,
  type MuscleParams,
} from '../engines/muscle';
import type { Lang, OrganId } from '../i18n/translations';

interface PhysiologyChartProps {
  organ: OrganId;
  lang: Lang;
  title: string;
  compact?: boolean;
  alveolusOut: AlveolusOutput;
  nephronParams: NephronParams;
  nephronOut: NephronOutput;
  stomachParams: StomachParams;
  stomachOut: StomachOutput;
  heartParams: HeartParams;
  heartOut: HeartOutput;
  skinParams: SkinParams;
  skinOut: SkinOutput;
  earParams: EarParams;
  earOut: EarOutput;
  eyeParams: EyeParams;
  eyeOut: EyeOutput;
  liverParams: LiverParams;
  liverOut: LiverOutput;
  brainParams: BrainParams;
  brainOut: BrainOutput;
  immuneParams: ImmuneParams;
  immuneOut: ImmuneOutput;
  airwayParams: AirwayParams;
  airwayOut: AirwayOutput;
  veinParams: VeinParams;
  veinOut: VeinOutput;
  spineParams: SpineParams;
  spineOut: SpineOutput;
  thyroidParams: ThyroidParams;
  thyroidOut: ThyroidOutput;
  toothParams?: ToothParams;
  toothOut?: ToothOutput;
  tumorParams?: TumorParams;
  tumorOut?: TumorOutput;
  pancreasParams?: PancreasParams;
  pancreasOut?: PancreasOutput;
  pelvisMaleParams?: PelvisMaleParams;
  pelvisMaleOut?: PelvisMaleOutput;
  pelvisFemaleParams?: PelvisFemaleParams;
  pelvisFemaleOut?: PelvisFemaleOutput;
  gallbladderParams?: GallbladderParams;
  gallbladderOut?: GallbladderOutput;
  kneeParams?: KneeParams;
  kneeOut?: KneeOutput;
  colonParams?: ColonParams;
  colonOut?: ColonOutput;
  sinusParams?: SinusParams;
  sinusOut?: SinusOutput;
  bladderParams?: BladderParams;
  bladderOut?: BladderOutput;
  boneParams?: BoneParams;
  boneOut?: BoneOutput;
  muscleParams?: MuscleParams;
  muscleOut?: MuscleOutput;
}

export const PhysiologyChart: React.FC<PhysiologyChartProps> = ({
  organ,
  lang,
  title,
  compact = false,
  alveolusOut,
  nephronParams,
  nephronOut,
  stomachParams,
  stomachOut,
  heartParams,
  heartOut,
  skinParams,
  skinOut,
  earParams,
  earOut,
  eyeParams,
  eyeOut,
  liverParams,
  liverOut,
  brainParams,
  brainOut,
  immuneParams,
  immuneOut,
  airwayParams,
  airwayOut,
  veinParams,
  veinOut,
  spineParams,
  spineOut,
  thyroidParams,
  thyroidOut,
  toothParams = DEFAULT_TOOTH_PARAMS,
  toothOut = simulateTooth(DEFAULT_TOOTH_PARAMS),
  tumorParams: _tumorParams = DEFAULT_TUMOR_PARAMS,
  tumorOut = simulateTumor(DEFAULT_TUMOR_PARAMS),
  pancreasParams = DEFAULT_PANCREAS_PARAMS,
  pancreasOut = simulatePancreas(DEFAULT_PANCREAS_PARAMS),
  pelvisMaleParams = DEFAULT_PELVIS_MALE_PARAMS,
  pelvisMaleOut = simulatePelvisMale(DEFAULT_PELVIS_MALE_PARAMS),
  pelvisFemaleParams = DEFAULT_PELVIS_FEMALE_PARAMS,
  pelvisFemaleOut = simulatePelvisFemale(DEFAULT_PELVIS_FEMALE_PARAMS),
  gallbladderParams = DEFAULT_GALLBLADDER_PARAMS,
  gallbladderOut = simulateGallbladder(DEFAULT_GALLBLADDER_PARAMS),
  kneeParams = DEFAULT_KNEE_PARAMS,
  kneeOut = simulateKnee(DEFAULT_KNEE_PARAMS),
  colonParams = DEFAULT_COLON_PARAMS,
  colonOut = simulateColon(DEFAULT_COLON_PARAMS),
  sinusParams = DEFAULT_SINUS_PARAMS,
  sinusOut = simulateSinus(DEFAULT_SINUS_PARAMS),
  bladderParams = DEFAULT_BLADDER_PARAMS,
  bladderOut = simulateBladder(DEFAULT_BLADDER_PARAMS),
  boneParams = DEFAULT_BONE_PARAMS,
  boneOut = simulateBone(DEFAULT_BONE_PARAMS),
  muscleParams = DEFAULT_MUSCLE_PARAMS,
  muscleOut = simulateMuscle(DEFAULT_MUSCLE_PARAMS),
}) => {
  const width = 340;
  const height = compact ? 124 : 152;
  const padL = 36;
  const padR = 14;
  const padT = compact ? 10 : 12;
  const padB = compact ? 22 : 26;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  if (organ === 'tooth') {
    // Tooth: Stephan pH Curve (0 - 120 min) showing Demineralization Acid Bath below Critical pH 5.5
    const sCurve = computeStephanCurve(toothParams);
    const tPadT = 24;
    const tPadR = 16;
    const tPadB = 22;
    const tH = compact ? 136 : 158;
    const tPlotW = width - padL - tPadR;
    const tPlotH = tH - tPadT - tPadB;
    const minPh = 4.0;
    const maxPh = 7.1;
    const xOfMin = (m: number) => padL + (Math.min(120, Math.max(0, m)) / 120) * tPlotW;
    const yOfPh = (ph: number) =>
      tPadT + (1 - (Math.min(maxPh, Math.max(minPh, ph)) - minPh) / (maxPh - minPh)) * tPlotH;

    const userPts = sCurve
      .map((pt) => `${xOfMin(pt.minute).toFixed(1)},${yOfPh(pt.plaquePh).toFixed(1)}`)
      .join(' ');
    const refPts = sCurve
      .map((pt) => `${xOfMin(pt.minute).toFixed(1)},${yOfPh(pt.singleMealPh).toFixed(1)}`)
      .join(' ');

    const minPt = sCurve.reduce((best, pt) => (pt.plaquePh < best.plaquePh ? pt : best), sCurve[0]);
    const yCrit55 = yOfPh(5.5);
    const yCritCur = yOfPh(toothOut.criticalPh);
    const isUrgent = toothOut.stateId === 'acute_pulpitis';
    const isWarn = toothOut.stateId === 'dentin_hypersensitivity' || toothOut.stateId === 'acid_demineralization';
    const lineColor = isUrgent
      ? 'var(--arterial)'
      : isWarn
        ? '#c97a24'
        : 'var(--accent-pine)';

    return (
      <div className="chart-card">
        <p className="chart-card-title">{title}</p>
        <svg viewBox={`0 0 ${width} ${tH}`} width="100%" role="img" aria-label={title}>
          {/* Legend */}
          <g transform={`translate(${padL}, 4)`}>
            <line x1="0" y1="6" x2="11" y2="6" stroke={lineColor} strokeWidth="2.3" />
            <text x="14" y="9" fontSize="8.0" fill="var(--text-secondary)">
              {lang === 'zh' ? '当前牙面 pH' : 'Current pH'}
            </text>
            <line
              x1="72"
              y1="6"
              x2="83"
              y2="6"
              stroke="var(--accent-pine)"
              strokeOpacity="0.65"
              strokeWidth="1.5"
              strokeDasharray="3 2"
            />
            <text x="86" y="9" fontSize="8.0" fill="var(--text-secondary)">
              {lang === 'zh' ? '单餐参照' : '1-Meal Ref'}
            </text>
          </g>
          <text
            x={width - 8}
            y="13"
            textAnchor="end"
            fontSize="8.1"
            fontWeight="600"
            fill={lineColor}
          >
            {lang === 'zh'
              ? `谷底 pH ${toothOut.plaqueMinPh.toFixed(2)} · 酸海 ${toothOut.acidBathMinPerDay}min/日`
              : `Min pH ${toothOut.plaqueMinPh.toFixed(2)} · ${toothOut.acidBathMinPerDay}m/d`}
          </text>

          {/* Acid demineralization zone shading below active critical pH */}
          <rect
            x={padL}
            y={yCritCur}
            width={tPlotW}
            height={Math.max(2, tH - tPadB - yCritCur)}
            fill="var(--arterial)"
            opacity="0.11"
          />

          {/* Standard Hydroxyapatite Critical pH 5.5 dashed reference */}
          <line
            x1={padL}
            y1={yCrit55}
            x2={width - tPadR}
            y2={yCrit55}
            stroke="var(--arterial)"
            strokeOpacity="0.55"
            strokeWidth="1.15"
            strokeDasharray="4 3"
          />
          <text
            x={width - tPadR - 2}
            y={yCrit55 - 3}
            textAnchor="end"
            fontSize="7.6"
            fill="var(--arterial)"
          >
            {lang === 'zh' ? 'pH 5.5 釉质脱矿线' : 'pH 5.5 Critical'}
          </text>

          {/* Fluoride-shifted critical pH line when strong fluoride lowers threshold noticeably */}
          {toothOut.criticalPh <= 5.25 && (
            <>
              <line
                x1={padL}
                y1={yCritCur}
                x2={width - tPadR}
                y2={yCritCur}
                stroke="#2f7f6d"
                strokeOpacity="0.72"
                strokeWidth="1.1"
                strokeDasharray="2 2"
              />
              <text
                x={padL + 3}
                y={yCritCur + 9}
                fontSize="7.4"
                fill="#2f7f6d"
              >
                {lang === 'zh'
                  ? `含氟护盾线 pH ${toothOut.criticalPh.toFixed(2)}`
                  : `Fluoride pH ${toothOut.criticalPh.toFixed(2)}`}
              </text>
            </>
          )}

          {/* Horizontal grid & Y ticks */}
          {[4.5, 5.5, 6.5].map((phVal) => (
            <g key={phVal}>
              <line
                x1={padL}
                y1={yOfPh(phVal)}
                x2={width - tPadR}
                y2={yOfPh(phVal)}
                stroke="var(--border-subtle)"
                strokeOpacity="0.45"
                strokeWidth="0.8"
              />
              <text
                x={padL - 5}
                y={yOfPh(phVal) + 3}
                textAnchor="end"
                fontSize="8.2"
                fill="var(--text-muted)"
              >
                {phVal.toFixed(1)}
              </text>
            </g>
          ))}

          {/* Axes */}
          <line x1={padL} y1={tPadT} x2={padL} y2={tH - tPadB} stroke="var(--border-strong)" strokeWidth="1" />
          <line x1={padL} y1={tH - tPadB} x2={width - tPadR} y2={tH - tPadB} stroke="var(--border-strong)" strokeWidth="1" />

          {/* Single-meal reference curve */}
          <polyline
            points={refPts}
            fill="none"
            stroke="var(--accent-pine)"
            strokeOpacity="0.58"
            strokeWidth="1.5"
            strokeDasharray="3 2"
          />

          {/* Current user Stephan pH trajectory */}
          <polyline
            points={userPts}
            fill="none"
            stroke={lineColor}
            strokeWidth="2.35"
            strokeLinejoin="round"
            strokeLinecap="round"
          />

          {/* Lowest pH nadir marker */}
          <circle
            cx={xOfMin(minPt.minute)}
            cy={yOfPh(minPt.plaquePh)}
            r="4.2"
            fill={lineColor}
            stroke="var(--bg-elevated)"
            strokeWidth="1.6"
          />

          <text
            x={padL + tPlotW / 2}
            y={tH - 5}
            textAnchor="middle"
            fontSize="8.8"
            fill="var(--text-muted)"
          >
            {lang === 'zh' ? '进糖后观察时间窗 (0–120 分钟)' : 'Observation Window After Sugar (0–120 min)'}
          </text>
          <text
            x={10}
            y={tPadT + tPlotH / 2}
            textAnchor="middle"
            fontSize="8.4"
            fill="var(--text-muted)"
            transform={`rotate(-90 10 ${tPadT + tPlotH / 2})`}
          >
            pH
          </text>
        </svg>
      </div>
    );
  }

  if (organ === 'alveolus') {
    const maxPO2 = 120;
    const xOf = (po2: number) => padL + (Math.min(maxPO2, Math.max(0, po2)) / maxPO2) * plotW;
    const yOf = (sat: number) => padT + (1 - Math.min(100, Math.max(0, sat)) / 100) * plotH;

    const pts: string[] = [];
    for (let p = 0; p <= maxPO2; p += 2) {
      pts.push(`${xOf(p).toFixed(1)},${yOf(hillSaturation(p)).toFixed(1)}`);
    }

    const curX = xOf(alveolusOut.arterialPO2);
    const curY = yOf(alveolusOut.saO2);
    const critX = xOf(60);

    return (
      <div className="chart-card">
        <p className="chart-card-title">{title}</p>
        <svg viewBox={`0 0 ${width} ${height}`} width="100%" role="img" aria-label={title}>
          {[25, 50, 75, 100].map((v) => (
            <g key={v}>
              <line
                x1={padL}
                y1={yOf(v)}
                x2={width - padR}
                y2={yOf(v)}
                stroke="var(--border-subtle)"
                strokeWidth="1"
                strokeDasharray={v === 100 ? undefined : '2 2'}
              />
              <text
                x={padL - 6}
                y={yOf(v) + 3.5}
                textAnchor="end"
                fontSize="9.5"
                fill="var(--text-muted)"
              >
                {v}
              </text>
            </g>
          ))}

          <line
            x1={critX}
            y1={padT}
            x2={critX}
            y2={height - padB}
            stroke="var(--arterial)"
            strokeOpacity="0.45"
            strokeDasharray="3 3"
          />
          <text x={critX + 4} y={height - padB - 6} fontSize="8.5" fill="var(--arterial)">
            60 mmHg
          </text>

          <polyline
            fill="none"
            stroke="var(--accent-pine)"
            strokeWidth="2.3"
            strokeLinejoin="round"
            points={pts.join(' ')}
          />

          <line
            x1={curX}
            y1={curY}
            x2={curX}
            y2={height - padB}
            stroke="var(--text-muted)"
            strokeDasharray="2 2"
          />
          <line
            x1={padL}
            y1={curY}
            x2={curX}
            y2={curY}
            stroke="var(--text-muted)"
            strokeDasharray="2 2"
          />

          <circle
            cx={curX}
            cy={curY}
            r="4.8"
            fill={alveolusOut.saO2 < 92 ? 'var(--arterial)' : 'var(--accent-pine)'}
            stroke="var(--bg-elevated)"
            strokeWidth="2"
          />
          <text
            x={curX > width - 95 ? curX - 8 : curX + 8}
            y={curY < padT + 22 ? curY + 15 : curY - 8}
            textAnchor={curX > width - 95 ? 'end' : 'start'}
            fontSize="9.5"
            fontWeight="600"
            fill="var(--text-primary)"
          >
            {`${alveolusOut.arterialPO2} / ${alveolusOut.saO2}%`}
          </text>

          <text
            x={padL + plotW / 2}
            y={height - 5}
            textAnchor="middle"
            fontSize="9.5"
            fill="var(--text-muted)"
          >
            PO₂ (mmHg)
          </text>
          <text
            x={10}
            y={padT + plotH / 2}
            textAnchor="middle"
            fontSize="9.5"
            fill="var(--text-muted)"
            transform={`rotate(-90 10 ${padT + plotH / 2})`}
          >
            SaO₂ (%)
          </text>
        </svg>
      </div>
    );
  }

  if (organ === 'nephron') {
    const maxG = 22;
    const maxRate = 550;
    const xOf = (g: number) => padL + (Math.min(maxG, Math.max(0, g)) / maxG) * plotW;
    const yOf = (r: number) => padT + (1 - Math.min(maxRate, Math.max(0, r)) / maxRate) * plotH;

    const gfr = Math.max(20, nephronOut.gfr);
    const filteredPts: string[] = [];
    const reabsorbedPts: string[] = [];
    const excretedPts: string[] = [];

    for (let g = 0; g <= maxG; g += 0.5) {
      const res = computeGlucoseTitration(g, gfr);
      filteredPts.push(`${xOf(g).toFixed(1)},${yOf(res.filteredLoad).toFixed(1)}`);
      reabsorbedPts.push(`${xOf(g).toFixed(1)},${yOf(res.reabsorbed).toFixed(1)}`);
      excretedPts.push(`${xOf(g).toFixed(1)},${yOf(res.excreted).toFixed(1)}`);
    }

    const curX = xOf(nephronParams.bloodGlucose);
    const threshX = xOf(10.0);

    return (
      <div className="chart-card">
        <p className="chart-card-title">{title}</p>
        <svg viewBox={`0 0 ${width} ${height}`} width="100%" role="img" aria-label={title}>
          {[0, 150, 300, 450].map((v) => (
            <g key={v}>
              <line
                x1={padL}
                y1={yOf(v)}
                x2={width - padR}
                y2={yOf(v)}
                stroke="var(--border-subtle)"
                strokeWidth="1"
                strokeDasharray={v === 0 ? undefined : '2 2'}
              />
              <text
                x={padL - 5}
                y={yOf(v) + 3.5}
                textAnchor="end"
                fontSize="9"
                fill="var(--text-muted)"
              >
                {v}
              </text>
            </g>
          ))}

          <line
            x1={threshX}
            y1={padT}
            x2={threshX}
            y2={height - padB}
            stroke="var(--gold)"
            strokeOpacity="0.65"
            strokeDasharray="3 3"
          />
          <text x={threshX + 3} y={padT + 10} fontSize="8.5" fill="var(--gold)">
            {lang === 'zh' ? '肾糖阈 ~10' : 'Thresh ~10'}
          </text>

          <polyline
            fill="none"
            stroke="var(--venous)"
            strokeWidth="1.5"
            strokeDasharray="4 3"
            points={filteredPts.join(' ')}
          />
          <polyline
            fill="none"
            stroke="var(--accent-pine)"
            strokeWidth="2.1"
            points={reabsorbedPts.join(' ')}
          />
          <polyline
            fill="none"
            stroke="var(--arterial)"
            strokeWidth="2.1"
            points={excretedPts.join(' ')}
          />

          <line
            x1={curX}
            y1={padT}
            x2={curX}
            y2={height - padB}
            stroke="var(--text-primary)"
            strokeOpacity="0.45"
            strokeWidth="1.2"
          />
          <circle
            cx={curX}
            cy={yOf(nephronOut.reabsorbedGlucose)}
            r="3.8"
            fill="var(--accent-pine)"
            stroke="var(--bg-elevated)"
            strokeWidth="1.5"
          />
          <circle
            cx={curX}
            cy={yOf(nephronOut.urineGlucoseExcretion)}
            r="4.2"
            fill="var(--arterial)"
            stroke="var(--bg-elevated)"
            strokeWidth="1.5"
          />

          <g transform={`translate(${padL + 4}, ${padT + 3})`}>
            <line x1="0" y1="5" x2="11" y2="5" stroke="var(--accent-pine)" strokeWidth="2" />
            <text x="14" y="8" fontSize="8.5" fill="var(--text-secondary)">
              {lang === 'zh' ? '重吸收' : 'Reabsorb'}
            </text>
            <line x1="56" y1="5" x2="67" y2="5" stroke="var(--arterial)" strokeWidth="2" />
            <text x="70" y="8" fontSize="8.5" fill="var(--text-secondary)">
              {lang === 'zh' ? '尿糖溢出' : 'Excreted'}
            </text>
          </g>

          <text
            x={padL + plotW / 2}
            y={height - 5}
            textAnchor="middle"
            fontSize="9.5"
            fill="var(--text-muted)"
          >
            {lang === 'zh' ? '血糖浓度 (mmol/L)' : 'Plasma Glucose (mmol/L)'}
          </text>
          <text
            x={10}
            y={padT + plotH / 2}
            textAnchor="middle"
            fontSize="9"
            fill="var(--text-muted)"
            transform={`rotate(-90 10 ${padT + plotH / 2})`}
          >
            mg/min
          </text>
        </svg>
      </div>
    );
  }

  if (organ === 'stomach') {
    const refluxByPosture = computeRefluxByPosture(stomachParams);
    const acidAttackScore = Math.round(12 + ((stomachParams.acidLoad - 1) / 9) * 83);
    const defenseScore = Math.round(stomachParams.mucosaBarrier);
    const balanceSign = stomachOut.netBarrierBalance > 0 ? '+' : '';
    const postureRows: { id: StomachPosture; label: string; value: number }[] = [
      {
        id: 'upright',
        label: lang === 'zh' ? '直立 / 垫高' : 'Upright',
        value: refluxByPosture.upright,
      },
      {
        id: 'left_side',
        label: lang === 'zh' ? '左侧卧位' : 'Left Side',
        value: refluxByPosture.left_side,
      },
      {
        id: 'flat_right',
        label: lang === 'zh' ? '平躺 / 右侧卧' : 'Flat / Right',
        value: refluxByPosture.flat_right,
      },
    ];

    const barX = 88;
    const barMaxW = 204;
    const stomachH = 172;

    return (
      <div className="chart-card">
        <p className="chart-card-title">{title}</p>
        <svg viewBox={`0 0 ${width} ${stomachH}`} width="100%" role="img" aria-label={title}>
          <text x="6" y="13" fontSize="9" fontWeight="600" fill="var(--text-secondary)">
            {lang === 'zh' ? '黏膜防御 vs 胃酸侵蚀' : 'Defense vs Acid Attack'}
          </text>
          <text
            x={width - 6}
            y="13"
            textAnchor="end"
            fontSize="9"
            fontWeight="600"
            fill={stomachOut.netBarrierBalance < 0 ? 'var(--arterial)' : 'var(--accent-pine)'}
          >
            {`pH ${stomachOut.gastricPh.toFixed(1)} · ${lang === 'zh' ? '净余量' : 'Net'} ${balanceSign}${stomachOut.netBarrierBalance}`}
          </text>

          <text x="6" y="31" fontSize="8.8" fill="var(--text-muted)">
            {lang === 'zh' ? '黏液防御' : 'Defense'}
          </text>
          <rect
            x={barX}
            y="22"
            width={barMaxW}
            height="10"
            rx="5"
            fill="var(--border-subtle)"
            opacity="0.55"
          />
          <rect
            x={barX}
            y="22"
            width={Math.max(4, (defenseScore / 100) * barMaxW)}
            height="10"
            rx="5"
            fill="var(--accent-pine)"
          />
          <text
            x={barX + barMaxW + 6}
            y="30.5"
            fontSize="9"
            fontWeight="600"
            fill="var(--accent-pine)"
          >
            {defenseScore}%
          </text>

          <text x="6" y="49" fontSize="8.8" fill="var(--text-muted)">
            {lang === 'zh' ? '酸/酶攻击' : 'Acid Attack'}
          </text>
          <rect
            x={barX}
            y="40"
            width={barMaxW}
            height="10"
            rx="5"
            fill="var(--border-subtle)"
            opacity="0.55"
          />
          <rect
            x={barX}
            y="40"
            width={Math.max(4, (acidAttackScore / 100) * barMaxW)}
            height="10"
            rx="5"
            fill={acidAttackScore > defenseScore ? 'var(--arterial)' : 'var(--gold)'}
          />
          <text
            x={barX + barMaxW + 6}
            y="48.5"
            fontSize="9"
            fontWeight="600"
            fill={acidAttackScore > defenseScore ? 'var(--arterial)' : 'var(--gold)'}
          >
            {acidAttackScore}
          </text>

          <line x1="6" y1="64" x2={width - 6} y2="64" stroke="var(--border-subtle)" strokeWidth="1" />

          <text x="6" y="80" fontSize="9" fontWeight="600" fill="var(--text-secondary)">
            {lang === 'zh'
              ? '同参数下不同体位反流风险对比'
              : 'Reflux Risk Across Postures (Same Tone)'}
          </text>

          <line
            x1={barX + barMaxW * 0.5}
            y1="88"
            x2={barX + barMaxW * 0.5}
            y2="152"
            stroke="var(--arterial)"
            strokeOpacity="0.4"
            strokeDasharray="2.5 2.5"
          />
          <text
            x={barX + barMaxW * 0.5}
            y="164"
            textAnchor="middle"
            fontSize="8.2"
            fill="var(--arterial)"
          >
            {lang === 'zh' ? '50% 反流警戒线' : '50% Reflux Alert'}
          </text>

          {postureRows.map((row, idx) => {
            const y = 92 + idx * 21;
            const isCurrent = row.id === stomachParams.posture;
            const fillCol =
              row.value >= 50
                ? 'var(--arterial)'
                : row.value >= 25
                  ? 'var(--gold)'
                  : 'var(--accent-pine)';
            return (
              <g key={row.id}>
                {isCurrent && (
                  <rect
                    x="2"
                    y={y - 3}
                    width={width - 4}
                    height="18"
                    rx="4"
                    fill="var(--accent-pine-soft)"
                  />
                )}
                <text
                  x="8"
                  y={y + 9.5}
                  fontSize="8.8"
                  fontWeight={isCurrent ? '700' : '500'}
                  fill={isCurrent ? 'var(--text-primary)' : 'var(--text-muted)'}
                >
                  {isCurrent ? `▸ ${row.label}` : row.label}
                </text>
                <rect
                  x={barX}
                  y={y + 1.5}
                  width={barMaxW}
                  height="9"
                  rx="4.5"
                  fill="var(--border-subtle)"
                  opacity="0.5"
                />
                <rect
                  x={barX}
                  y={y + 1.5}
                  width={Math.max(4, (row.value / 100) * barMaxW)}
                  height="9"
                  rx="4.5"
                  fill={fillCol}
                  opacity={isCurrent ? 1 : 0.62}
                />
                <text
                  x={barX + barMaxW + 6}
                  y={y + 9.5}
                  fontSize="9"
                  fontWeight={isCurrent ? '700' : '500'}
                  fill={isCurrent ? fillCol : 'var(--text-secondary)'}
                >
                  {row.value}%
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    );
  }

  if (organ === 'heart') {
    // Heart: Coronary Supply Capacity vs Myocardial Demand across Plaque Stenosis (0 - 90%)
    const curve = computeSupplyDemandCurve(heartParams);
    const maxSten = 90;
    const maxVal = Math.max(
      260,
      Math.ceil(Math.max(...curve.map((c) => Math.max(c.maxSupplyIndex, c.demandIndex))) / 50) * 50
    );
    const xOf = (s: number) => padL + (Math.min(maxSten, Math.max(0, s)) / maxSten) * plotW;
    const yOf = (v: number) => padT + (1 - Math.min(maxVal, Math.max(0, v)) / maxVal) * plotH;

    const supplyPts = curve
      .map((p) => `${xOf(p.stenosisPct).toFixed(1)},${yOf(p.maxSupplyIndex).toFixed(1)}`)
      .join(' ');
    const demandY = yOf(heartOut.myocardialDemandIndex);
    const curX = xOf(heartParams.plaqueStenosisPct);
    const curSupplyY = yOf(heartOut.maxCoronaryCapacity);
    const critX = xOf(70);

    return (
      <div className="chart-card">
        <p className="chart-card-title">{title}</p>
        <svg viewBox={`0 0 ${width} ${height}`} width="100%" role="img" aria-label={title}>
          {[0, Math.round(maxVal * 0.33), Math.round(maxVal * 0.66), maxVal].map((v) => (
            <g key={v}>
              <line
                x1={padL}
                y1={yOf(v)}
                x2={width - padR}
                y2={yOf(v)}
                stroke="var(--border-subtle)"
                strokeWidth="1"
                strokeDasharray={v === 0 ? undefined : '2 2'}
              />
              <text
                x={padL - 5}
                y={yOf(v) + 3.5}
                textAnchor="end"
                fontSize="8.8"
                fill="var(--text-muted)"
              >
                {v}
              </text>
            </g>
          ))}

          {/* Severe stenosis zone (>70%) subtle warning tint */}
          <rect
            x={critX}
            y={padT}
            width={width - padR - critX}
            height={plotH}
            fill="var(--arterial)"
            opacity="0.065"
          />
          <line
            x1={critX}
            y1={padT}
            x2={critX}
            y2={height - padB}
            stroke="var(--arterial)"
            strokeOpacity="0.45"
            strokeDasharray="3 3"
          />
          <text x={critX - 3} y={padT + 10} textAnchor="end" fontSize="8.2" fill="var(--arterial)">
            {lang === 'zh' ? '70% 临界狭窄' : '70% Critical'}
          </text>

          {/* Myocardial Demand horizontal line (HR x SBP) */}
          <line
            x1={padL}
            y1={demandY}
            x2={width - padR}
            y2={demandY}
            stroke="var(--arterial)"
            strokeWidth="1.7"
            strokeDasharray="5 3"
          />

          {/* Max Coronary Supply Capacity curve (Poiseuille collapse) */}
          <polyline
            fill="none"
            stroke="var(--accent-pine)"
            strokeWidth="2.3"
            strokeLinejoin="round"
            points={supplyPts}
          />

          {/* Current stenosis vertical line & markers */}
          <line
            x1={curX}
            y1={padT}
            x2={curX}
            y2={height - padB}
            stroke="var(--text-primary)"
            strokeOpacity="0.45"
            strokeWidth="1.2"
          />
          <circle
            cx={curX}
            cy={demandY}
            r="3.6"
            fill="var(--arterial)"
            stroke="var(--bg-elevated)"
            strokeWidth="1.5"
          />
          <circle
            cx={curX}
            cy={curSupplyY}
            r="4.5"
            fill={heartOut.supplyDemandRatio < 0.85 ? 'var(--arterial)' : 'var(--accent-pine)'}
            stroke="var(--bg-elevated)"
            strokeWidth="1.8"
          />
          <text
            x={curX > width - 85 ? curX - 8 : curX + 7}
            y={Math.min(height - padB - 6, Math.max(padT + 13, curSupplyY - 6))}
            textAnchor={curX > width - 85 ? 'end' : 'start'}
            fontSize="9"
            fontWeight="600"
            fill={heartOut.supplyDemandRatio < 0.85 ? 'var(--arterial)' : 'var(--text-primary)'}
          >
            {`S/D ${heartOut.supplyDemandRatio.toFixed(2)}`}
          </text>

          {/* Compact inline legend */}
          <g transform={`translate(${padL + 4}, ${padT + 2})`}>
            <line x1="0" y1="5" x2="11" y2="5" stroke="var(--accent-pine)" strokeWidth="2.2" />
            <text x="14" y="8" fontSize="8.3" fill="var(--text-secondary)">
              {lang === 'zh' ? '冠脉供血上限' : 'Max Supply'}
            </text>
            <line
              x1="74"
              y1="5"
              x2="85"
              y2="5"
              stroke="var(--arterial)"
              strokeWidth="1.7"
              strokeDasharray="3 2"
            />
            <text x="88" y="8" fontSize="8.3" fill="var(--text-secondary)">
              {lang === 'zh' ? '心肌耗氧' : 'Demand'}
            </text>
          </g>

          <text
            x={padL + plotW / 2}
            y={height - 5}
            textAnchor="middle"
            fontSize="9.2"
            fill="var(--text-muted)"
          >
            {lang === 'zh' ? '冠脉斑块狭窄程度 (%)' : 'Coronary Stenosis (%)'}
          </text>
          <text
            x={10}
            y={padT + plotH / 2}
            textAnchor="middle"
            fontSize="8.8"
            fill="var(--text-muted)"
            transform={`rotate(-90 10 ${padT + plotH / 2})`}
          >
            Index
          </text>
        </svg>
      </div>
    );
  }

  if (organ === 'skin') {
    // Skin: Evaporative Cooling Power vs Relative Humidity (20 - 95%)
    const humCurve = computeEvapByHumidity(skinParams);
    const minH = 20;
    const maxH = 95;
    const maxW = Math.max(
      320,
      Math.ceil(Math.max(...humCurve.map((p) => p.evapCoolingWatts), 180) / 80) * 80
    );
    const xOf = (h: number) =>
      padL + ((Math.min(maxH, Math.max(minH, h)) - minH) / (maxH - minH)) * plotW;
    const yOf = (w: number) => padT + (1 - Math.min(maxW, Math.max(0, w)) / maxW) * plotH;

    const evapPts = humCurve
      .map((p) => `${xOf(p.humidityPct).toFixed(1)},${yOf(p.evapCoolingWatts).toFixed(1)}`)
      .join(' ');
    const curX = xOf(skinParams.humidityPct);
    const curY = yOf(skinOut.evapCoolingWatts);
    const muggyX = xOf(75);
    const netSign = skinOut.netHeatBalanceW > 0 ? '+' : '';

    return (
      <div className="chart-card">
        <p className="chart-card-title">{title}</p>
        <svg viewBox={`0 0 ${width} ${height}`} width="100%" role="img" aria-label={title}>
          {[0, Math.round(maxW * 0.33), Math.round(maxW * 0.66), maxW].map((v) => (
            <g key={v}>
              <line
                x1={padL}
                y1={yOf(v)}
                x2={width - padR}
                y2={yOf(v)}
                stroke="var(--border-subtle)"
                strokeWidth="1"
                strokeDasharray={v === 0 ? undefined : '2 2'}
              />
              <text
                x={padL - 5}
                y={yOf(v) + 3.5}
                textAnchor="end"
                fontSize="8.8"
                fill="var(--text-muted)"
              >
                {v}
              </text>
            </g>
          ))}

          <rect
            x={muggyX}
            y={padT}
            width={width - padR - muggyX}
            height={plotH}
            fill="var(--arterial)"
            opacity="0.065"
          />
          <line
            x1={muggyX}
            y1={padT}
            x2={muggyX}
            y2={height - padB}
            stroke="var(--gold)"
            strokeOpacity="0.6"
            strokeDasharray="3 3"
          />
          <text x={muggyX - 3} y={padT + 10} textAnchor="end" fontSize="8.2" fill="var(--gold)">
            {lang === 'zh' ? '75% 高湿阻滞区' : '75% Humid Stall'}
          </text>

          <polyline
            fill="none"
            stroke="var(--venous)"
            strokeWidth="2.3"
            strokeLinejoin="round"
            points={evapPts}
          />

          <line
            x1={curX}
            y1={padT}
            x2={curX}
            y2={height - padB}
            stroke="var(--text-primary)"
            strokeOpacity="0.4"
            strokeDasharray="2 2"
          />
          <circle
            cx={curX}
            cy={curY}
            r="4.6"
            fill={skinOut.netHeatBalanceW > 35 ? 'var(--arterial)' : 'var(--venous)'}
            stroke="var(--bg-elevated)"
            strokeWidth="1.8"
          />
          <text
            x={curX > width - 105 ? curX - 8 : curX + 8}
            y={curY < padT + 20 ? curY + 14 : curY - 7}
            textAnchor={curX > width - 105 ? 'end' : 'start'}
            fontSize="9"
            fontWeight="600"
            fill="var(--text-primary)"
          >
            {`${skinOut.evapCoolingWatts}W (${skinOut.evapEfficiencyPct}%)`}
          </text>

          <text
            x={padL + 4}
            y={padT + 10}
            fontSize="8.5"
            fontWeight="600"
            fill={skinOut.netHeatBalanceW > 35 ? 'var(--arterial)' : 'var(--accent-pine)'}
          >
            {`${lang === 'zh' ? '净热平衡' : 'Net Heat'}: ${netSign}${skinOut.netHeatBalanceW} W`}
          </text>

          <text
            x={padL + plotW / 2}
            y={height - 5}
            textAnchor="middle"
            fontSize="9.2"
            fill="var(--text-muted)"
          >
            {lang === 'zh' ? '环境相对湿度 (%)' : 'Relative Humidity (%)'}
          </text>
          <text
            x={10}
            y={padT + plotH / 2}
            textAnchor="middle"
            fontSize="8.8"
            fill="var(--text-muted)"
            transform={`rotate(-90 10 ${padT + plotH / 2})`}
          >
            Watts
          </text>
        </svg>
      </div>
    );
  }

  if (organ === 'ear') {
    // Ear: Epley Maneuver Stone Return Progress (%) vs Vertigo Decay (%) across Stages 0..4
    const traj = computeEpleyTrajectory(earParams);
    const earPadT = 24;
    const earPadR = 26;
    const earPadB = 22;
    const earH = compact ? 136 : 156;
    const earPlotW = width - padL - earPadR;
    const earPlotH = earH - earPadT - earPadB;
    const xOfStage = (st: number) => padL + (Math.min(4, Math.max(0, st)) / 4) * earPlotW;
    const yOfPct = (pct: number) => earPadT + (1 - Math.min(100, Math.max(0, pct)) / 100) * earPlotH;

    const progressPts = traj
      .map((pt) => `${xOfStage(pt.stage).toFixed(1)},${yOfPct(pt.stoneArcPos * 100).toFixed(1)}`)
      .join(' ');
    const vertigoPts = traj
      .map((pt) => `${xOfStage(pt.stage).toFixed(1)},${yOfPct(pt.vertigoIntensityPct).toFixed(1)}`)
      .join(' ');

    const curStageX = xOfStage(earParams.epleyStage);
    const stageAxisLabels =
      lang === 'zh'
        ? ['自由', '① 诱发', '② 转头', '③ 侧卧', '④ 归位']
        : ['Free', '① Provoke', '② Turn', '③ Roll', '④ Sit Up'];

    return (
      <div className="chart-card">
        <p className="chart-card-title">{title}</p>
        <svg viewBox={`0 0 ${width} ${earH}`} width="100%" role="img" aria-label={title}>
          <g transform={`translate(${padL}, 4)`}>
            <line x1="0" y1="6" x2="11" y2="6" stroke="var(--accent-pine)" strokeWidth="2.2" />
            <text x="14" y="9" fontSize="8.3" fill="var(--text-secondary)">
              {lang === 'zh' ? '耳石归位进度' : 'Stone Return'}
            </text>
            <line
              x1="82"
              y1="6"
              x2="93"
              y2="6"
              stroke="var(--arterial)"
              strokeWidth="2"
              strokeDasharray="3 2"
            />
            <text x="96" y="9" fontSize="8.3" fill="var(--text-secondary)">
              {lang === 'zh' ? '眩晕强度' : 'Vertigo'}
            </text>
          </g>
          <text
            x={width - 8}
            y="13"
            textAnchor="end"
            fontSize="8.6"
            fontWeight="600"
            fill={earOut.vertigoIntensityPct >= 40 ? 'var(--arterial)' : 'var(--accent-pine)'}
          >
            {`${Math.round(earOut.stoneArcPos * 100)}% / ${earOut.vertigoIntensityPct}%`}
          </text>

          {[0, 50, 100].map((v) => (
            <g key={v}>
              <line
                x1={padL}
                y1={yOfPct(v)}
                x2={width - earPadR}
                y2={yOfPct(v)}
                stroke="var(--border-subtle)"
                strokeWidth="1"
                strokeDasharray={v === 0 ? undefined : '2 2'}
              />
              <text
                x={padL - 5}
                y={yOfPct(v) + 3.5}
                textAnchor="end"
                fontSize="8.8"
                fill="var(--text-muted)"
              >
                {v}%
              </text>
            </g>
          ))}

          <line
            x1={curStageX}
            y1={earPadT}
            x2={curStageX}
            y2={earH - earPadB}
            stroke="var(--accent-pine)"
            strokeOpacity="0.45"
            strokeWidth="1.5"
            strokeDasharray="3 2"
          />

          <polyline
            fill="none"
            stroke="var(--accent-pine)"
            strokeWidth="2.3"
            strokeLinejoin="round"
            points={progressPts}
          />
          <polyline
            fill="none"
            stroke="var(--arterial)"
            strokeWidth="2.1"
            strokeLinejoin="round"
            strokeDasharray="4 2.5"
            points={vertigoPts}
          />

          {traj.map((pt) => {
            const sx = xOfStage(pt.stage);
            const isCur = pt.stage === earParams.epleyStage;
            return (
              <g key={pt.stage}>
                <circle
                  cx={sx}
                  cy={yOfPct(pt.stoneArcPos * 100)}
                  r={isCur ? '4.6' : '2.8'}
                  fill="var(--accent-pine)"
                  stroke="var(--bg-elevated)"
                  strokeWidth={isCur ? '1.8' : '1'}
                />
                <circle
                  cx={sx}
                  cy={yOfPct(pt.vertigoIntensityPct)}
                  r={isCur ? '4.4' : '2.6'}
                  fill="var(--arterial)"
                  stroke="var(--bg-elevated)"
                  strokeWidth={isCur ? '1.8' : '1'}
                />
                <text
                  x={sx}
                  y={earH - 6}
                  textAnchor="middle"
                  fontSize="8.3"
                  fontWeight={isCur ? '700' : '500'}
                  fill={isCur ? 'var(--accent-pine)' : 'var(--text-muted)'}
                >
                  {stageAxisLabels[pt.stage]}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    );
  }

  if (organ === 'eye') {
    // Eye: Goldmann IOP (mmHg) vs Ambient Light (0-100%) at current angleWidthDeg
    const curve = computeIopByLight(eyeParams);
    const ePadT = 24;
    const ePadR = 22;
    const ePadB = 22;
    const eH = compact ? 136 : 156;
    const ePlotW = width - padL - ePadR;
    const ePlotH = eH - ePadT - ePadB;
    const maxIop = 65;
    const xOf = (light: number) => padL + (Math.min(100, Math.max(0, light)) / 100) * ePlotW;
    const yOf = (iop: number) => ePadT + (1 - Math.min(maxIop, Math.max(0, iop)) / maxIop) * ePlotH;

    const iopPts = curve
      .map((pt) => `${xOf(pt.ambientLightPct).toFixed(1)},${yOf(pt.iopMmHg).toFixed(1)}`)
      .join(' ');
    const curX = xOf(eyeParams.ambientLightPct);
    const curY = yOf(eyeOut.iopMmHg);
    const safeY = yOf(21);
    const dangerY = yOf(38);

    return (
      <div className="chart-card">
        <p className="chart-card-title">{title}</p>
        <svg viewBox={`0 0 ${width} ${eH}`} width="100%" role="img" aria-label={title}>
          <g transform={`translate(${padL}, 4)`}>
            <line x1="0" y1="6" x2="11" y2="6" stroke="var(--accent-pine)" strokeWidth="2.2" />
            <text x="14" y="9" fontSize="8.3" fill="var(--text-secondary)">
              {lang === 'zh' ? '眼压 IOP' : 'IOP Curve'}
            </text>
            <line
              x1="72"
              y1="6"
              x2="83"
              y2="6"
              stroke="var(--gold)"
              strokeWidth="1.6"
              strokeDasharray="3 2"
            />
            <text x="86" y="9" fontSize="8.3" fill="var(--text-secondary)">
              {lang === 'zh' ? '21 正常上限' : '21 Normal'}
            </text>
          </g>
          <text
            x={width - 8}
            y="13"
            textAnchor="end"
            fontSize="8.6"
            fontWeight="600"
            fill={eyeOut.iopMmHg >= 25 ? 'var(--arterial)' : 'var(--accent-pine)'}
          >
            {`${eyeOut.iopMmHg} mmHg`}
          </text>

          <rect
            x={padL}
            y={ePadT}
            width={ePlotW}
            height={Math.max(0, dangerY - ePadT)}
            fill="var(--arterial)"
            opacity="0.065"
          />

          {[0, 20, 40, 60].map((v) => (
            <g key={v}>
              <line
                x1={padL}
                y1={yOf(v)}
                x2={width - ePadR}
                y2={yOf(v)}
                stroke="var(--border-subtle)"
                strokeWidth="1"
                strokeDasharray={v === 0 ? undefined : '2 2'}
              />
              <text
                x={padL - 5}
                y={yOf(v) + 3.5}
                textAnchor="end"
                fontSize="8.6"
                fill="var(--text-muted)"
              >
                {v}
              </text>
            </g>
          ))}

          <line
            x1={padL}
            y1={safeY}
            x2={width - ePadR}
            y2={safeY}
            stroke="var(--gold)"
            strokeOpacity="0.65"
            strokeDasharray="3 2.5"
          />

          <polyline
            fill="none"
            stroke={eyeOut.iopMmHg >= 25 ? 'var(--arterial)' : 'var(--accent-pine)'}
            strokeWidth="2.3"
            strokeLinejoin="round"
            points={iopPts}
          />

          <line
            x1={curX}
            y1={ePadT}
            x2={curX}
            y2={eH - ePadB}
            stroke="var(--text-primary)"
            strokeOpacity="0.4"
            strokeDasharray="2 2"
          />
          <circle
            cx={curX}
            cy={curY}
            r="4.6"
            fill={eyeOut.iopMmHg >= 25 ? 'var(--arterial)' : 'var(--accent-pine)'}
            stroke="var(--bg-elevated)"
            strokeWidth="1.8"
          />

          <text
            x={padL + ePlotW / 2}
            y={eH - 5}
            textAnchor="middle"
            fontSize="9"
            fill="var(--text-muted)"
          >
            {lang === 'zh' ? '环境亮度 (0% 关灯 → 100% 明亮)' : 'Ambient Light (0% Dark → 100% Bright)'}
          </text>
          <text
            x={10}
            y={ePadT + ePlotH / 2}
            textAnchor="middle"
            fontSize="8.5"
            fill="var(--text-muted)"
            transform={`rotate(-90 10 ${ePadT + ePlotH / 2})`}
          >
            mmHg
          </text>
        </svg>
      </div>
    );
  }

  if (organ === 'liver') {
    // Liver: GSH Shield (%) & Zone 3 Necrosis Risk (%) vs Acetaminophen 24h Dose (0-6000 mg)
    const curve = computeGshByDose(liverParams);
    const lPadT = 24;
    const lPadR = 22;
    const lPadB = 22;
    const lH = compact ? 136 : 156;
    const lPlotW = width - padL - lPadR;
    const lPlotH = lH - lPadT - lPadB;
    const maxMg = 6000;
    const xOf = (mg: number) => padL + (Math.min(maxMg, Math.max(0, mg)) / maxMg) * lPlotW;
    const yOf = (pct: number) => lPadT + (1 - Math.min(100, Math.max(0, pct)) / 100) * lPlotH;

    const gshPts = curve
      .map((pt) => `${xOf(pt.acetaminophenMg).toFixed(1)},${yOf(pt.gshReservePct).toFixed(1)}`)
      .join(' ');
    const riskPts = curve
      .map((pt) => `${xOf(pt.acetaminophenMg).toFixed(1)},${yOf(pt.zone3NecrosisRiskPct).toFixed(1)}`)
      .join(' ');
    const curX = xOf(liverParams.acetaminophenMg);
    const maxSafeX = xOf(4000);

    return (
      <div className="chart-card">
        <p className="chart-card-title">{title}</p>
        <svg viewBox={`0 0 ${width} ${lH}`} width="100%" role="img" aria-label={title}>
          <g transform={`translate(${padL}, 4)`}>
            <line x1="0" y1="6" x2="11" y2="6" stroke="var(--accent-pine)" strokeWidth="2.2" />
            <text x="14" y="9" fontSize="8.3" fill="var(--text-secondary)">
              {lang === 'zh' ? 'GSH 护盾' : 'GSH Reserve'}
            </text>
            <line
              x1="74"
              y1="6"
              x2="85"
              y2="6"
              stroke="var(--arterial)"
              strokeWidth="2"
              strokeDasharray="3 2"
            />
            <text x="88" y="9" fontSize="8.3" fill="var(--text-secondary)">
              {lang === 'zh' ? '3区坏死风险' : 'Zone 3 Risk'}
            </text>
          </g>
          <text
            x={width - 8}
            y="13"
            textAnchor="end"
            fontSize="8.6"
            fontWeight="600"
            fill={liverOut.gshReservePct < 35 ? 'var(--arterial)' : 'var(--accent-pine)'}
          >
            {`GSH ${liverOut.gshReservePct}%`}
          </text>

          <rect
            x={maxSafeX}
            y={lPadT}
            width={Math.max(0, width - lPadR - maxSafeX)}
            height={lPlotH}
            fill="var(--arterial)"
            opacity="0.065"
          />

          {[0, 50, 100].map((v) => (
            <g key={v}>
              <line
                x1={padL}
                y1={yOf(v)}
                x2={width - lPadR}
                y2={yOf(v)}
                stroke="var(--border-subtle)"
                strokeWidth="1"
                strokeDasharray={v === 0 ? undefined : '2 2'}
              />
              <text
                x={padL - 5}
                y={yOf(v) + 3.5}
                textAnchor="end"
                fontSize="8.6"
                fill="var(--text-muted)"
              >
                {v}%
              </text>
            </g>
          ))}

          <line
            x1={maxSafeX}
            y1={lPadT}
            x2={maxSafeX}
            y2={lH - lPadB}
            stroke="var(--arterial)"
            strokeOpacity="0.5"
            strokeDasharray="3 2.5"
          />
          <text x={maxSafeX - 3} y={lPadT + 10} textAnchor="end" fontSize="8" fill="var(--arterial)">
            4000mg
          </text>

          <polyline
            fill="none"
            stroke="var(--accent-pine)"
            strokeWidth="2.3"
            strokeLinejoin="round"
            points={gshPts}
          />
          <polyline
            fill="none"
            stroke="var(--arterial)"
            strokeWidth="2.1"
            strokeLinejoin="round"
            strokeDasharray="4 2.5"
            points={riskPts}
          />

          <line
            x1={curX}
            y1={lPadT}
            x2={curX}
            y2={lH - lPadB}
            stroke="var(--text-primary)"
            strokeOpacity="0.42"
            strokeWidth="1.2"
          />
          <circle
            cx={curX}
            cy={yOf(liverOut.gshReservePct)}
            r="4.3"
            fill="var(--accent-pine)"
            stroke="var(--bg-elevated)"
            strokeWidth="1.7"
          />
          <circle
            cx={curX}
            cy={yOf(liverOut.zone3NecrosisRiskPct)}
            r="4.3"
            fill="var(--arterial)"
            stroke="var(--bg-elevated)"
            strokeWidth="1.7"
          />

          <text
            x={padL + lPlotW / 2}
            y={lH - 5}
            textAnchor="middle"
            fontSize="9"
            fill="var(--text-muted)"
          >
            {lang === 'zh' ? '24h 对乙酰氨基酚累计剂量 (0–6000 mg)' : '24h Acetaminophen Dose (0–6000 mg)'}
          </text>
          <text
            x={10}
            y={lPadT + lPlotH / 2}
            textAnchor="middle"
            fontSize="8.5"
            fill="var(--text-muted)"
            transform={`rotate(-90 10 ${lPadT + lPlotH / 2})`}
          >
            %
          </text>
        </svg>
      </div>
    );
  }

  if (organ === 'immune') {
    // Immune: Histamine Trigger (%) vs MAP (mmHg) & Glottic Airway Patency (%) with IM Epinephrine overlay
    const curve = computeAnaphylaxisCurve(immuneParams);
    const iPadT = 24;
    const iPadR = 22;
    const iPadB = 22;
    const iH = compact ? 136 : 156;
    const iPlotW = width - padL - iPadR;
    const iPlotH = iH - iPadT - iPadB;
    const xOfLoad = (load: number) => padL + (Math.min(100, Math.max(0, load)) / 100) * iPlotW;
    const yOfPct = (v: number) => iPadT + (1 - Math.min(100, Math.max(0, v)) / 100) * iPlotH;
    // Scale MAP 40..100 mmHg cleanly onto the same vertical band as 0..100% glottic openness
    const yOfMap = (map: number) => iPadT + (1 - Math.min(60, Math.max(0, map - 40)) / 60) * iPlotH;

    const mapPts = curve
      .map((pt) => `${xOfLoad(pt.allergenLoad).toFixed(1)},${yOfMap(pt.mapMmHg).toFixed(1)}`)
      .join(' ');
    const airPts = curve
      .map((pt) => `${xOfLoad(pt.allergenLoad).toFixed(1)},${yOfPct(pt.airwayOpenPct).toFixed(1)}`)
      .join(' ');
    const noEpiMapPts = curve
      .map((pt) => `${xOfLoad(pt.allergenLoad).toFixed(1)},${yOfMap(pt.mapNoEpiMmHg).toFixed(1)}`)
      .join(' ');
    const curX = xOfLoad(immuneParams.allergenLoad);
    const shockY = yOfMap(65);
    const hasEpi = immuneParams.epinephrineDoseMg >= 0.1;

    return (
      <div className="chart-card">
        <p className="chart-card-title">{title}</p>
        <svg viewBox={`0 0 ${width} ${iH}`} width="100%" role="img" aria-label={title}>
          <g transform={`translate(${padL}, 4)`}>
            <line x1="0" y1="6" x2="11" y2="6" stroke="var(--arterial)" strokeWidth="2.2" />
            <text x="14" y="9" fontSize="8.2" fill="var(--text-secondary)">
              {lang === 'zh' ? '平均动脉压 MAP' : 'MAP (mmHg)'}
            </text>
            <line
              x1="92"
              y1="6"
              x2="103"
              y2="6"
              stroke="var(--venous)"
              strokeWidth="2.0"
              strokeDasharray="3 2"
            />
            <text x="106" y="9" fontSize="8.2" fill="var(--text-secondary)">
              {lang === 'zh' ? '声门开放度' : 'Glottis %'}
            </text>
          </g>
          <text
            x={width - 8}
            y="13"
            textAnchor="end"
            fontSize="8.4"
            fontWeight="600"
            fill={
              immuneOut.mapMmHg < 68 || immuneOut.airwayOpenPct < 52
                ? 'var(--arterial)'
                : 'var(--accent-pine)'
            }
          >
            {`MAP ${immuneOut.mapMmHg} · ${immuneOut.airwayOpenPct}%`}
          </text>

          {/* Shock & asphyxiation danger zone below 65 mmHg */}
          <rect
            x={padL}
            y={shockY}
            width={iPlotW}
            height={Math.max(0, iH - iPadB - shockY)}
            fill="var(--arterial)"
            opacity="0.065"
          />

          {[100, 80, 65, 45].map((v) => (
            <g key={v}>
              <line
                x1={padL}
                y1={yOfMap(v)}
                x2={width - iPadR}
                y2={yOfMap(v)}
                stroke={v === 65 ? 'var(--gold)' : 'var(--border-subtle)'}
                strokeOpacity={v === 65 ? '0.75' : '1'}
                strokeWidth="1"
                strokeDasharray={v === 65 ? '3 2.5' : '2 2'}
              />
              <text
                x={padL - 5}
                y={yOfMap(v) + 3.5}
                textAnchor="end"
                fontSize="8.3"
                fill={v === 65 ? 'var(--gold)' : 'var(--text-muted)'}
              >
                {v}
              </text>
            </g>
          ))}

          <text x={width - iPadR - 2} y={shockY - 3} textAnchor="end" fontSize="7.8" fill="var(--gold)">
            {lang === 'zh' ? '休克警戒 MAP 65' : 'Shock MAP 65'}
          </text>

          {/* Ghost baseline curve when epinephrine is active to visually prove rescue lift! */}
          {hasEpi && (
            <polyline
              fill="none"
              stroke="var(--arterial)"
              strokeOpacity="0.28"
              strokeWidth="1.5"
              strokeDasharray="2.5 2.5"
              points={noEpiMapPts}
            />
          )}

          <polyline
            fill="none"
            stroke="var(--venous)"
            strokeWidth="1.9"
            strokeDasharray="4 2.5"
            points={airPts}
          />
          <polyline
            fill="none"
            stroke="var(--arterial)"
            strokeWidth="2.3"
            strokeLinejoin="round"
            points={mapPts}
          />

          <line
            x1={curX}
            y1={iPadT}
            x2={curX}
            y2={iH - iPadB}
            stroke="var(--text-primary)"
            strokeOpacity="0.45"
            strokeWidth="1.2"
          />
          <circle
            cx={curX}
            cy={yOfPct(immuneOut.airwayOpenPct)}
            r="3.8"
            fill="var(--venous)"
            stroke="var(--bg-elevated)"
            strokeWidth="1.5"
          />
          <circle
            cx={curX}
            cy={yOfMap(immuneOut.mapMmHg)}
            r="4.6"
            fill={immuneOut.mapMmHg < 68 ? 'var(--arterial)' : 'var(--accent-pine)'}
            stroke="var(--bg-elevated)"
            strokeWidth="1.8"
          />

          <text
            x={padL + iPlotW / 2}
            y={iH - 5}
            textAnchor="middle"
            fontSize="9"
            fill="var(--text-muted)"
          >
            {lang === 'zh'
              ? '过敏原触发 / 肥大细胞脱颗粒强度 (0–100%)'
              : 'Allergen Trigger / Mast Cell Degranulation (0–100%)'}
          </text>
          <text
            x={10}
            y={iPadT + iPlotH / 2}
            textAnchor="middle"
            fontSize="8.3"
            fill="var(--text-muted)"
            transform={`rotate(-90 10 ${iPadT + iPlotH / 2})`}
          >
            mmHg
          </text>
        </svg>
      </div>
    );
  }

  if (organ === 'brain') {
    // Brain: Monro-Kellie Exponential ICP (mmHg) & CSF Buffer (%) vs Hematoma Volume (0-110 mL)
    const mkCurve = computeMonroKellieCurve(brainParams);
    const bPadT = 24;
    const bPadR = 22;
    const bPadB = 22;
    const bH = compact ? 136 : 156;
    const bPlotW = width - padL - bPadR;
    const bPlotH = bH - bPadT - bPadB;
    const maxMl = 110;
    const maxIcp = 75;
    const xOfMl = (ml: number) => padL + (Math.min(maxMl, Math.max(0, ml)) / maxMl) * bPlotW;
    const yOfIcp = (icp: number) => bPadT + (1 - Math.min(maxIcp, Math.max(0, icp)) / maxIcp) * bPlotH;
    const yOfBuf = (pct: number) => bPadT + (1 - Math.min(100, Math.max(0, pct)) / 100) * bPlotH;

    const icpPts = mkCurve
      .map((pt) => `${xOfMl(pt.hematomaMl).toFixed(1)},${yOfIcp(pt.icpMmHg).toFixed(1)}`)
      .join(' ');
    const bufPts = mkCurve
      .map((pt) => `${xOfMl(pt.hematomaMl).toFixed(1)},${yOfBuf(pt.csfBufferRemainingPct).toFixed(1)}`)
      .join(' ');
    const curX = xOfMl(brainParams.hematomaMl);
    const cliffX = xOfMl(45);

    return (
      <div className="chart-card">
        <p className="chart-card-title">{title}</p>
        <svg viewBox={`0 0 ${width} ${bH}`} width="100%" role="img" aria-label={title}>
          <g transform={`translate(${padL}, 4)`}>
            <line x1="0" y1="6" x2="11" y2="6" stroke="var(--arterial)" strokeWidth="2.2" />
            <text x="14" y="9" fontSize="8.3" fill="var(--text-secondary)">
              {lang === 'zh' ? '颅内压 ICP' : 'ICP (mmHg)'}
            </text>
            <line
              x1="74"
              y1="6"
              x2="85"
              y2="6"
              stroke="var(--venous)"
              strokeWidth="1.9"
              strokeDasharray="3 2"
            />
            <text x="88" y="9" fontSize="8.3" fill="var(--text-secondary)">
              {lang === 'zh' ? '脑脊液缓冲' : 'CSF Buffer'}
            </text>
          </g>
          <text
            x={width - 8}
            y="13"
            textAnchor="end"
            fontSize="8.6"
            fontWeight="600"
            fill={brainOut.icpMmHg >= 21 ? 'var(--arterial)' : 'var(--accent-pine)'}
          >
            {`ICP ${brainOut.icpMmHg} mmHg`}
          </text>

          <rect
            x={cliffX}
            y={bPadT}
            width={Math.max(0, width - bPadR - cliffX)}
            height={bPlotH}
            fill="var(--arterial)"
            opacity="0.065"
          />

          {[0, 25, 50, 75].map((v) => (
            <g key={v}>
              <line
                x1={padL}
                y1={yOfIcp(v)}
                x2={width - bPadR}
                y2={yOfIcp(v)}
                stroke="var(--border-subtle)"
                strokeWidth="1"
                strokeDasharray={v === 0 ? undefined : '2 2'}
              />
              <text
                x={padL - 5}
                y={yOfIcp(v) + 3.5}
                textAnchor="end"
                fontSize="8.6"
                fill="var(--text-muted)"
              >
                {v}
              </text>
            </g>
          ))}

          <line
            x1={cliffX}
            y1={bPadT}
            x2={cliffX}
            y2={bH - bPadB}
            stroke="var(--gold)"
            strokeOpacity="0.65"
            strokeDasharray="3 2.5"
          />
          <text x={cliffX - 3} y={bPadT + 10} textAnchor="end" fontSize="7.9" fill="var(--gold)">
            {lang === 'zh' ? '清醒期拐点 ~45mL' : 'Cliff ~45mL'}
          </text>

          <polyline
            fill="none"
            stroke="var(--venous)"
            strokeWidth="1.8"
            strokeDasharray="4 2.5"
            points={bufPts}
          />
          <polyline
            fill="none"
            stroke="var(--arterial)"
            strokeWidth="2.3"
            strokeLinejoin="round"
            points={icpPts}
          />

          <line
            x1={curX}
            y1={bPadT}
            x2={curX}
            y2={bH - bPadB}
            stroke="var(--text-primary)"
            strokeOpacity="0.45"
            strokeWidth="1.2"
          />
          <circle
            cx={curX}
            cy={yOfIcp(brainOut.icpMmHg)}
            r="4.6"
            fill={brainOut.icpMmHg >= 21 ? 'var(--arterial)' : 'var(--accent-pine)'}
            stroke="var(--bg-elevated)"
            strokeWidth="1.8"
          />

          <text
            x={padL + bPlotW / 2}
            y={bH - 5}
            textAnchor="middle"
            fontSize="9"
            fill="var(--text-muted)"
          >
            {lang === 'zh' ? '硬膜外血肿体积 (0–110 mL)' : 'Epidural Hematoma Volume (0–110 mL)'}
          </text>
          <text
            x={10}
            y={bPadT + bPlotH / 2}
            textAnchor="middle"
            fontSize="8.5"
            fill="var(--text-muted)"
            transform={`rotate(-90 10 ${bPadT + bPlotH / 2})`}
          >
            mmHg
          </text>
        </svg>
      </div>
    );
  }

  // Airway: Boyle's Law Subglottic Air-Cannon Pressure (cmH2O) vs Diaphragm Thrust Force (0-100%)
  if (organ === 'airway') {
    const aCurve = computeAirwayBoyleCurve(airwayParams);
    const aPadT = 24;
    const aPadR = 20;
    const aPadB = 22;
    const aH = compact ? 136 : 156;
    const aPlotW = width - padL - aPadR;
    const aPlotH = aH - aPadT - aPadB;
    const maxP = 120;
    const xOfT = (pct: number) => padL + (Math.min(100, Math.max(0, pct)) / 100) * aPlotW;
    const yOfP = (p: number) => aPadT + (1 - Math.min(maxP, Math.max(0, p)) / maxP) * aPlotH;

    const pPts = aCurve
      .map((pt) => `${xOfT(pt.thrustPct).toFixed(1)},${yOfP(pt.pressureCmH2O).toFixed(1)}`)
      .join(' ');
    const threshP = aCurve[0]?.thresholdCmH2O ?? 48;
    const threshY = yOfP(threshP);
    const curThrust =
      airwayParams.intervention === 'heimlich_thrust'
        ? Math.max(airwayParams.thrustForcePct, 35)
        : airwayParams.thrustForcePct;
    const curX = xOfT(curThrust);
    const curY = yOfP(airwayOut.airwayPressureCmH2O);
    const clears = airwayOut.airwayPressureCmH2O >= threshP && !airwayOut.worsenedByWrongAction;

    return (
      <div className="chart-card">
        <p className="chart-card-title">{title}</p>
        <svg viewBox={`0 0 ${width} ${aH}`} width="100%" role="img" aria-label={title}>
          <g transform={`translate(${padL}, 4)`}>
            <line x1="0" y1="6" x2="11" y2="6" stroke="var(--accent-pine)" strokeWidth="2.2" />
            <text x="14" y="9" fontSize="8.3" fill="var(--text-secondary)">
              {lang === 'zh' ? '波义耳冲击压' : 'Boyle Jet P'}
            </text>
            <line
              x1="78"
              y1="6"
              x2="89"
              y2="6"
              stroke="var(--arterial)"
              strokeWidth="1.8"
              strokeDasharray="3 2"
            />
            <text x="92" y="9" fontSize="8.3" fill="var(--text-secondary)">
              {lang === 'zh' ? '冲出阈值' : 'Dislodge Thresh'}
            </text>
          </g>
          <text
            x={width - 8}
            y="13"
            textAnchor="end"
            fontSize="8.5"
            fontWeight="600"
            fill={airwayOut.worsenedByWrongAction ? 'var(--arterial)' : clears ? 'var(--accent-pine)' : 'var(--gold)'}
          >
            {`${airwayOut.airwayPressureCmH2O} / ${threshP} cmH₂O`}
          </text>

          {/* Above-threshold expulsion zone */}
          <rect
            x={padL}
            y={aPadT}
            width={aPlotW}
            height={Math.max(0, threshY - aPadT)}
            fill="var(--accent-pine)"
            opacity="0.065"
          />

          {[0, 40, 80, 120].map((v) => (
            <g key={v}>
              <line
                x1={padL}
                y1={yOfP(v)}
                x2={width - aPadR}
                y2={yOfP(v)}
                stroke="var(--border-subtle)"
                strokeWidth="1"
                strokeDasharray={v === 0 ? undefined : '2 2'}
              />
              <text
                x={padL - 5}
                y={yOfP(v) + 3.5}
                textAnchor="end"
                fontSize="8.6"
                fill="var(--text-muted)"
              >
                {v}
              </text>
            </g>
          ))}

          {/* Dynamic Impaction Expulsion Threshold Line */}
          <line
            x1={padL}
            y1={threshY}
            x2={width - aPadR}
            y2={threshY}
            stroke="var(--arterial)"
            strokeWidth="1.6"
            strokeDasharray="4 2.5"
          />
          <text
            x={width - aPadR - 3}
            y={Math.max(aPadT + 9, threshY - 4)}
            textAnchor="end"
            fontSize="7.9"
            fill="var(--arterial)"
          >
            {airwayOut.worsenedByWrongAction
              ? lang === 'zh'
                ? `怼深抬高阈值 ${threshP}`
                : `Wedged ${threshP}`
              : lang === 'zh'
                ? `冲出阈值 ${threshP}`
                : `Threshold ${threshP}`}
          </text>

          {/* Boyle's Law curve */}
          <polyline
            fill="none"
            stroke="var(--accent-pine)"
            strokeWidth="2.3"
            strokeLinejoin="round"
            points={pPts}
          />

          {/* Current working point */}
          <line
            x1={curX}
            y1={aPadT}
            x2={curX}
            y2={aH - aPadB}
            stroke="var(--text-primary)"
            strokeOpacity="0.4"
            strokeWidth="1.2"
          />
          <circle
            cx={curX}
            cy={curY}
            r="4.7"
            fill={airwayOut.worsenedByWrongAction ? 'var(--arterial)' : clears ? 'var(--accent-pine)' : 'var(--gold)'}
            stroke="var(--bg-elevated)"
            strokeWidth="1.8"
          />

          <text
            x={padL + aPlotW / 2}
            y={aH - 5}
            textAnchor="middle"
            fontSize="9"
            fill="var(--text-muted)"
          >
            {lang === 'zh' ? '上腹顶膈压缩力度 (0–100%)' : 'Abdominal Thrust Diaphragm Lift (0–100%)'}
          </text>
          <text
            x={10}
            y={aPadT + aPlotH / 2}
            textAnchor="middle"
            fontSize="8.3"
            fill="var(--text-muted)"
            transform={`rotate(-90 10 ${aPadT + aPlotH / 2})`}
          >
            cmH₂O
          </text>
        </svg>
      </div>
    );
  }

  // Vein: Sitting Duration (0-12 h) vs Valve-Sinus Thrombus Occlusion (%) with Hourly Ankle-Pump Shield Reference
  if (organ === 'vein') {
    const vCurve = computeVeinStasisCurve(veinParams);
    const vPadT = 24;
    const vPadR = 20;
    const vPadB = 22;
    const vH = compact ? 136 : 156;
    const vPlotW = width - padL - vPadR;
    const vPlotH = vH - vPadT - vPadB;
    const maxHrs = 12;
    const xOfHr = (h: number) => padL + (Math.min(maxHrs, Math.max(0, h)) / maxHrs) * vPlotW;
    const yOfOcc = (pct: number) => vPadT + (1 - Math.min(100, Math.max(0, pct)) / 100) * vPlotH;

    const curOccPts = vCurve
      .map((pt) => `${xOfHr(pt.sittingHours).toFixed(1)},${yOfOcc(pt.occlusionCurrentPct).toFixed(1)}`)
      .join(' ');
    const protOccPts = vCurve
      .map((pt) => `${xOfHr(pt.sittingHours).toFixed(1)},${yOfOcc(pt.occlusionProtectedPct).toFixed(1)}`)
      .join(' ');
    const curHrX = xOfHr(veinParams.sittingHours);
    const riskZoneX = xOfHr(4);

    return (
      <div className="chart-card">
        <p className="chart-card-title">{title}</p>
        <svg viewBox={`0 0 ${width} ${vH}`} width="100%" role="img" aria-label={title}>
          <g transform={`translate(${padL}, 4)`}>
            <line x1="0" y1="6" x2="11" y2="6" stroke="var(--arterial)" strokeWidth="2.2" />
            <text x="14" y="9" fontSize="8.2" fill="var(--text-secondary)">
              {lang === 'zh' ? '当前堵塞' : 'Current Clot'}
            </text>
            <line
              x1="68"
              y1="6"
              x2="79"
              y2="6"
              stroke="var(--accent-pine)"
              strokeWidth="1.9"
              strokeDasharray="3 2"
            />
            <text x="82" y="9" fontSize="8.2" fill="var(--text-secondary)">
              {lang === 'zh' ? '每小时踝泵 25 次' : '25 Pumps/hr Shield'}
            </text>
          </g>
          <text
            x={width - 8}
            y="13"
            textAnchor="end"
            fontSize="8.5"
            fontWeight="600"
            fill={veinOut.thrombusOcclusionPct >= 42 ? 'var(--arterial)' : 'var(--venous)'}
          >
            {`${veinOut.hydrostaticPressureMmHg} mmHg`}
          </text>

          <rect
            x={riskZoneX}
            y={vPadT}
            width={Math.max(0, width - vPadR - riskZoneX)}
            height={vPlotH}
            fill="var(--arterial)"
            opacity="0.06"
          />

          {[0, 25, 50, 75, 100].map((v) => (
            <g key={v}>
              <line
                x1={padL}
                y1={yOfOcc(v)}
                x2={width - vPadR}
                y2={yOfOcc(v)}
                stroke="var(--border-subtle)"
                strokeWidth="1"
                strokeDasharray={v === 0 ? undefined : '2 2'}
              />
              <text
                x={padL - 5}
                y={yOfOcc(v) + 3.5}
                textAnchor="end"
                fontSize="8.4"
                fill="var(--text-muted)"
              >
                {v}%
              </text>
            </g>
          ))}

          <line
            x1={riskZoneX}
            y1={vPadT}
            x2={riskZoneX}
            y2={vH - vPadB}
            stroke="var(--gold)"
            strokeOpacity="0.65"
            strokeDasharray="3 2.5"
          />
          <text x={riskZoneX + 3} y={vPadT + 10} textAnchor="start" fontSize="7.8" fill="var(--gold)">
            {lang === 'zh' ? '4h 高危瘀滞线' : '4h Stasis Zone'}
          </text>

          <polyline
            fill="none"
            stroke="var(--accent-pine)"
            strokeWidth="1.9"
            strokeDasharray="4 2.5"
            points={protOccPts}
          />
          <polyline
            fill="none"
            stroke={veinOut.thrombusOcclusionPct >= 42 ? 'var(--arterial)' : 'var(--venous)'}
            strokeWidth="2.3"
            strokeLinejoin="round"
            points={curOccPts}
          />

          <line
            x1={curHrX}
            y1={vPadT}
            x2={curHrX}
            y2={vH - vPadB}
            stroke="var(--text-primary)"
            strokeOpacity="0.45"
            strokeWidth="1.2"
          />
          <circle
            cx={curHrX}
            cy={yOfOcc(veinOut.thrombusOcclusionPct)}
            r="4.6"
            fill={veinOut.thrombusOcclusionPct >= 42 ? 'var(--arterial)' : 'var(--accent-pine)'}
            stroke="var(--bg-elevated)"
            strokeWidth="1.8"
          />

          <text
            x={padL + vPlotW / 2}
            y={vH - 5}
            textAnchor="middle"
            fontSize="9"
            fill="var(--text-muted)"
          >
            {lang === 'zh' ? '连续久坐不动时长 (0–12 小时)' : 'Motionless Sitting Duration (0–12 h)'}
          </text>
          <text
            x={10}
            y={vPadT + vPlotH / 2}
            textAnchor="middle"
            fontSize="8.3"
            fill="var(--text-muted)"
            transform={`rotate(-90 10 ${vPadT + vPlotH / 2})`}
          >
            {lang === 'zh' ? '血栓堵塞 (%)' : 'Clot (%)'}
          </text>
        </svg>
      </div>
    );
  }

  if (organ === 'pancreas') {
    // Pancreas: 0-240 min Postprandial Blood Glucose Rollercoaster (mmol/L) & Insulin Pulse Curve
    const pCurve = computePancreasGlucoseCurve(pancreasParams);
    const pPadT = 24;
    const pPadR = 16;
    const pPadB = 22;
    const pH = compact ? 136 : 158;
    const pPlotW = width - padL - pPadR;
    const pPlotH = pH - pPadT - pPadB;
    const minG = 2.5;
    const maxG = 15.5;
    const xOfMin = (m: number) => padL + (Math.min(240, Math.max(0, m)) / 240) * pPlotW;
    const yOfG = (g: number) =>
      pPadT + (1 - (Math.min(maxG, Math.max(minG, g)) - minG) / (maxG - minG)) * pPlotH;
    const yOfIns = (insPct: number) =>
      pPadT + (1 - Math.min(100, Math.max(0, insPct)) / 100) * pPlotH * 0.84;

    const glucPts = pCurve
      .map((pt) => `${xOfMin(pt.minute).toFixed(1)},${yOfG(pt.glucoseMmolL).toFixed(1)}`)
      .join(' ');
    const insPts = pCurve
      .map((pt) => `${xOfMin(pt.minute).toFixed(1)},${yOfIns(pt.insulinRelPct).toFixed(1)}`)
      .join(' ');

    const peakPt = pCurve.reduce((best, pt) => (pt.glucoseMmolL > best.glucoseMmolL ? pt : best), pCurve[0]);
    const dipPt = pCurve
      .filter((pt) => pt.minute >= 105)
      .reduce((best, pt) => (pt.glucoseMmolL < best.glucoseMmolL ? pt : best), pCurve[pCurve.length - 1]);

    const isPancreatitis = pancreasOut.stateId === 'acute_pancreatitis';
    const isIr = pancreasOut.stateId === 'insulin_resistance';
    const isSpike = pancreasOut.stateId === 'glucose_spike';
    const lineColor = isPancreatitis
      ? 'var(--arterial)'
      : isIr
        ? '#c95c34'
        : isSpike
          ? '#c98824'
          : 'var(--accent-pine)';

    return (
      <div className="chart-card">
        <p className="chart-card-title">{title}</p>
        <svg viewBox={`0 0 ${width} ${pH}`} width="100%" role="img" aria-label={title}>
          <g transform={`translate(${padL}, 4)`}>
            <line x1="0" y1="6" x2="11" y2="6" stroke={lineColor} strokeWidth="2.3" />
            <text x="14" y="9" fontSize="8.0" fill="var(--text-secondary)">
              {lang === 'zh' ? '血糖 mmol/L' : 'Glucose'}
            </text>
            <line
              x1="68"
              y1="6"
              x2="79"
              y2="6"
              stroke="#d69628"
              strokeWidth="1.6"
              strokeDasharray="3 2"
            />
            <text x="82" y="9" fontSize="8.0" fill="var(--text-secondary)">
              {lang === 'zh' ? '胰岛素脉冲' : 'Insulin'}
            </text>
          </g>
          <text
            x={width - 8}
            y="13"
            textAnchor="end"
            fontSize="8.1"
            fontWeight="600"
            fill={lineColor}
          >
            {isPancreatitis
              ? lang === 'zh'
                ? `胰管 ${pancreasOut.intraductalPressureMmHg}mmHg · 脂肪酶 ${pancreasOut.serumLipaseUL}`
                : `Duct ${pancreasOut.intraductalPressureMmHg}mmHg · Lipase ${pancreasOut.serumLipaseUL}`
              : lang === 'zh'
                ? `峰 ${pancreasOut.peakGlucoseMmolL} · 谷 ${pancreasOut.nadirGlucoseMmolL}`
                : `Peak ${pancreasOut.peakGlucoseMmolL} · Dip ${pancreasOut.nadirGlucoseMmolL}`}
          </text>

          {/* Safe postprandial band (4.0 - 7.8 mmol/L) */}
          <rect
            x={padL}
            y={yOfG(7.8)}
            width={pPlotW}
            height={Math.max(2, yOfG(4.0) - yOfG(7.8))}
            fill="var(--accent-pine)"
            opacity="0.11"
          />

          {/* Threshold reference lines: 7.8 mmol/L high-spike & 3.9 mmol/L reactive dip */}
          <line
            x1={padL}
            y1={yOfG(7.8)}
            x2={width - pPadR}
            y2={yOfG(7.8)}
            stroke="#c96b3b"
            strokeOpacity="0.65"
            strokeWidth="1"
            strokeDasharray="3 2.5"
          />
          <text x={width - pPadR - 2} y={yOfG(7.8) - 2.5} textAnchor="end" fontSize="7.3" fill="#b8562e">
            {lang === 'zh' ? '7.8 稳糖上限' : '7.8 Cap'}
          </text>

          <line
            x1={padL}
            y1={yOfG(3.9)}
            x2={width - pPadR}
            y2={yOfG(3.9)}
            stroke="#c98824"
            strokeOpacity="0.7"
            strokeWidth="1"
            strokeDasharray="2.5 2.5"
          />
          <text x={width - pPadR - 2} y={yOfG(3.9) + 8.5} textAnchor="end" fontSize="7.2" fill="#a86d14">
            {lang === 'zh' ? '3.9 低谷/晕碳线' : '3.9 Crash Line'}
          </text>

          {[4, 8, 12].map((gv) => (
            <g key={gv}>
              <line
                x1={padL}
                y1={yOfG(gv)}
                x2={width - pPadR}
                y2={yOfG(gv)}
                stroke="var(--border-subtle)"
                strokeWidth="0.9"
                strokeDasharray="2 2"
              />
              <text
                x={padL - 5}
                y={yOfG(gv) + 3}
                textAnchor="end"
                fontSize="7.9"
                fill="var(--text-muted)"
              >
                {gv}
              </text>
            </g>
          ))}

          {[0, 60, 120, 180, 240].map((m) => (
            <text
              key={m}
              x={xOfMin(m)}
              y={pH - 8}
              textAnchor="middle"
              fontSize="7.8"
              fill="var(--text-muted)"
            >
              {m === 0 ? '0' : `${m / 60}h`}
            </text>
          ))}

          {/* Insulin pulse dashed curve */}
          <polyline
            fill="none"
            stroke="#d69628"
            strokeWidth="1.6"
            strokeDasharray="3.5 2.5"
            strokeLinejoin="round"
            points={insPts}
          />

          {/* Main postprandial glucose curve */}
          <polyline
            fill="none"
            stroke={lineColor}
            strokeWidth="2.4"
            strokeLinejoin="round"
            points={glucPts}
          />

          {/* Peak dot */}
          <circle
            cx={xOfMin(peakPt.minute)}
            cy={yOfG(peakPt.glucoseMmolL)}
            r="4.2"
            fill={lineColor}
            stroke="var(--bg-elevated)"
            strokeWidth="1.5"
          />

          {/* Reactive hypoglycemia dip marker when glucose drops <= 4.1 */}
          {dipPt.glucoseMmolL <= 4.1 && (
            <circle
              cx={xOfMin(dipPt.minute)}
              cy={yOfG(dipPt.glucoseMmolL)}
              r="4.0"
              fill="#c98824"
              stroke="var(--bg-elevated)"
              strokeWidth="1.5"
            />
          )}

          <text
            x={10}
            y={pPadT + pPlotH / 2}
            textAnchor="middle"
            fontSize="8.0"
            fill="var(--text-muted)"
            transform={`rotate(-90 10 ${pPadT + pPlotH / 2})`}
          >
            mmol/L
          </text>
        </svg>
      </div>
    );
  }

  if (organ === 'knee') {
    const kCurve = buildKneeLoadUrateCurve(kneeParams);
    const kPadT = 24;
    const kPadR = 16;
    const kPadB = 22;
    const kH = compact ? 136 : 158;
    const kPlotW = width - padL - kPadR;
    const kPlotH = kH - kPadT - kPadB;
    const xOfUa = (ua: number) => padL + ((Math.min(700, Math.max(200, ua)) - 200) / 500) * kPlotW;
    const yOfPct = (pct: number) => kPadT + (1 - Math.min(100, Math.max(0, pct)) / 100) * kPlotH;

    const protPts = kCurve
      .map((pt) => `${xOfUa(pt.uricAcidUmolL).toFixed(1)},${yOfPct(pt.protectedCrystalPct).toFixed(1)}`)
      .join(' ');
    const crysPts = kCurve
      .map((pt) => `${xOfUa(pt.uricAcidUmolL).toFixed(1)},${yOfPct(pt.crystalPrecipitationPct).toFixed(1)}`)
      .join(' ');
    const flarePts = kCurve
      .map((pt) => `${xOfUa(pt.uricAcidUmolL).toFixed(1)},${yOfPct(pt.flareSynovitisRiskPct).toFixed(1)}`)
      .join(' ');

    const threshX = xOfUa(URATE_SOLUBILITY_THRESHOLD_UMOLL);
    const curX = xOfUa(kneeParams.serumUricAcidUmolL);
    const curY = yOfPct(kneeOut.inflammationIndex * 100);
    const badgeColor =
      kneeOut.stateId === 'severe_synovitis'
        ? 'var(--arterial)'
        : kneeOut.stateId === 'acute_gout'
          ? '#b88220'
          : kneeOut.stateId === 'meniscus_wear'
            ? '#c96b3b'
            : 'var(--accent-pine)';

    return (
      <div className="chart-card">
        <p className="chart-card-title">{title}</p>
        <svg viewBox={`0 0 ${width} ${kH}`} width="100%" role="img" aria-label={title}>
          <g transform={`translate(${padL}, 4)`}>
            <line x1="0" y1="6" x2="10" y2="6" stroke="#3A6B7C" strokeWidth="1.5" strokeDasharray="3 2" />
            <text x="13" y="9" fontSize="7.4" fill="var(--text-secondary)">
              {lang === 'zh' ? '护膝基线' : 'Shield'}
            </text>
            <line x1="52" y1="6" x2="62" y2="6" stroke="#B88220" strokeWidth="2.0" />
            <text x="65" y="9" fontSize="7.4" fill="var(--text-secondary)">
              {lang === 'zh' ? '析晶' : 'MSU'}
            </text>
            <line x1="89" y1="6" x2="99" y2="6" stroke="#B84A39" strokeWidth="2.1" />
            <text x="102" y="9" fontSize="7.4" fill="var(--text-secondary)">
              {lang === 'zh' ? '滑膜炎' : 'Flare'}
            </text>
          </g>
          <text x={width - 8} y="13" textAnchor="end" fontSize="7.4" fontWeight="600" fill={badgeColor}>
            {lang === 'zh'
              ? `尿酸 ${kneeParams.serumUricAcidUmolL} · ${kneeOut.contactStressMPa}MPa · ${kneeOut.synovialEffusionMl}mL`
              : `UA ${kneeParams.serumUricAcidUmolL} · ${kneeOut.contactStressMPa}MPa · ${kneeOut.synovialEffusionMl}mL`}
          </text>

          {/* Safe solubility zone (< 420 umol/L) */}
          <rect
            x={padL}
            y={kPadT}
            width={Math.max(2, threshX - padL)}
            height={kPlotH}
            fill="var(--accent-pine)"
            opacity="0.09"
          />

          {[0, 50, 100].map((v) => (
            <g key={v}>
              <line
                x1={padL}
                y1={yOfPct(v)}
                x2={width - kPadR}
                y2={yOfPct(v)}
                stroke="var(--border-subtle)"
                strokeWidth="0.9"
                strokeDasharray="2 2"
              />
              <text x={padL - 5} y={yOfPct(v) + 3} textAnchor="end" fontSize="7.8" fill="var(--text-muted)">
                {v}%
              </text>
            </g>
          ))}

          {/* 420 umol/L solubility threshold vertical line */}
          <line
            x1={threshX}
            y1={kPadT}
            x2={threshX}
            y2={kPadT + kPlotH}
            stroke="#B88220"
            strokeWidth="1.25"
            strokeDasharray="3.5 2.5"
          />
          <text x={threshX + 3} y={kPadT + 10} fontSize="7.3" fontWeight="600" fill="#a86d14">
            {lang === 'zh' ? '420 溶解临界线' : '420 Solubility'}
          </text>

          {[200, 300, 420, 550, 700].map((ua) => (
            <text key={ua} x={xOfUa(ua)} y={kH - 7} textAnchor="middle" fontSize="7.7" fill="var(--text-muted)">
              {ua}
            </text>
          ))}

          <polyline fill="none" stroke="#3A6B7C" strokeWidth="1.5" strokeDasharray="3.5 2.5" strokeLinejoin="round" points={protPts} />
          <polyline fill="none" stroke="#B88220" strokeWidth="2.0" strokeLinejoin="round" points={crysPts} />
          <polyline fill="none" stroke="#B84A39" strokeWidth="2.2" strokeLinejoin="round" points={flarePts} />

          <circle cx={curX} cy={curY} r="4.3" fill={badgeColor} stroke="var(--bg-elevated)" strokeWidth="1.5" />

          <text
            x={10}
            y={kPadT + kPlotH / 2}
            textAnchor="middle"
            fontSize="7.8"
            fill="var(--text-muted)"
            transform={`rotate(-90 10 ${kPadT + kPlotH / 2})`}
          >
            {lang === 'zh' ? '风险 %' : 'Risk %'}
          </text>
        </svg>
      </div>
    );
  }

  if (organ === 'colon') {
    const cCurve = buildColonAbsorptionCurve(colonParams);
    const cPadT = 24;
    const cPadR = 16;
    const cPadB = 22;
    const cH = compact ? 136 : 158;
    const cPlotW = width - padL - cPadR;
    const cPlotH = cH - cPadT - cPadB;
    const xOfH = (h: number) => padL + ((Math.min(96, Math.max(6, h)) - 6) / 90) * cPlotW;
    const yOfMl = (ml: number) => cPadT + (1 - (Math.min(1520, Math.max(450, ml)) - 450) / 1070) * cPlotH;
    const yOfBristol = (b: number) => cPadT + (1 - (Math.min(7, Math.max(1, b)) - 1) / 6) * cPlotH;

    const waterPts = cCurve
      .map((pt) => `${xOfH(pt.transitHours).toFixed(1)},${yOfMl(pt.waterReabsorbedMl).toFixed(1)}`)
      .join(' ');
    const bristolPts = cCurve
      .map((pt) => `${xOfH(pt.transitHours).toFixed(1)},${yOfBristol(pt.bristolScale).toFixed(1)}`)
      .join(' ');

    const curX = xOfH(colonOut.transitHours);
    const curY = yOfMl(colonOut.waterReabsorbedMl);
    const badgeColor =
      colonOut.stateId === 'polyp_warning' || colonOut.stateId === 'osmotic_diarrhea'
        ? 'var(--arterial)'
        : colonOut.stateId === 'slow_constipation'
          ? '#b88220'
          : 'var(--accent-pine)';

    return (
      <div className="chart-card">
        <p className="chart-card-title">{title}</p>
        <svg viewBox={`0 0 ${width} ${cH}`} width="100%" role="img" aria-label={title}>
          <g transform={`translate(${padL}, 4)`}>
            <line x1="0" y1="6" x2="11" y2="6" stroke="var(--venous)" strokeWidth="2.2" />
            <text x="14" y="9" fontSize="7.8" fill="var(--text-secondary)">
              {lang === 'zh' ? '回吸水 mL' : 'Water mL'}
            </text>
            <line x1="68" y1="6" x2="79" y2="6" stroke="#c98824" strokeWidth="1.6" strokeDasharray="3 2" />
            <text x="82" y="9" fontSize="7.8" fill="var(--text-secondary)">
              {lang === 'zh' ? 'Bristol 1–7' : 'Bristol 1–7'}
            </text>
          </g>
          <text x={width - 8} y="13" textAnchor="end" fontSize="7.8" fontWeight="600" fill={badgeColor}>
            {lang === 'zh'
              ? `${colonOut.transitHours}h · 吸水 ${colonOut.waterReabsorbedMl}mL · B${colonOut.bristolScale}`
              : `${colonOut.transitHours}h · ${colonOut.waterReabsorbedMl}mL · B${colonOut.bristolScale}`}
          </text>

          {/* Optimal 24-36h window band */}
          <rect
            x={xOfH(24)}
            y={cPadT}
            width={Math.max(4, xOfH(36) - xOfH(24))}
            height={cPlotH}
            fill="var(--accent-pine)"
            opacity="0.13"
          />
          <text x={(xOfH(24) + xOfH(36)) / 2} y={cPadT + 9} textAnchor="middle" fontSize="7.0" fill="var(--accent-pine)">
            {lang === 'zh' ? '24–36h' : '24–36h'}
          </text>

          {/* Dry constipation & watery diarrhea threshold lines */}
          <line
            x1={padL}
            y1={yOfMl(1460)}
            x2={width - cPadR}
            y2={yOfMl(1460)}
            stroke="#b88220"
            strokeOpacity="0.65"
            strokeWidth="1"
            strokeDasharray="3 2.5"
          />
          <text x={width - cPadR - 2} y={yOfMl(1460) + 8.5} textAnchor="end" fontSize="7.1" fill="#a86d14">
            {lang === 'zh' ? '过干便秘 >1460' : 'Dry >1460'}
          </text>

          <line
            x1={padL}
            y1={yOfMl(850)}
            x2={width - cPadR}
            y2={yOfMl(850)}
            stroke="var(--arterial)"
            strokeOpacity="0.65"
            strokeWidth="1"
            strokeDasharray="3 2.5"
          />
          <text x={width - cPadR - 2} y={yOfMl(850) - 2.5} textAnchor="end" fontSize="7.1" fill="var(--arterial)">
            {lang === 'zh' ? '水样腹泻 <850' : 'Diarrhea <850'}
          </text>

          {[600, 1000, 1400].map((ml) => (
            <g key={ml}>
              <line
                x1={padL}
                y1={yOfMl(ml)}
                x2={width - cPadR}
                y2={yOfMl(ml)}
                stroke="var(--border-subtle)"
                strokeWidth="0.9"
                strokeDasharray="2 2"
              />
              <text x={padL - 4} y={yOfMl(ml) + 3} textAnchor="end" fontSize="7.5" fill="var(--text-muted)">
                {ml}
              </text>
            </g>
          ))}

          {[6, 24, 36, 65, 96].map((h) => (
            <text key={h} x={xOfH(h)} y={cH - 7} textAnchor="middle" fontSize="7.7" fill="var(--text-muted)">
              {h}h
            </text>
          ))}

          <polyline fill="none" stroke="#c98824" strokeWidth="1.6" strokeDasharray="3.5 2.5" strokeLinejoin="round" points={bristolPts} />
          <polyline fill="none" stroke="var(--venous)" strokeWidth="2.3" strokeLinejoin="round" points={waterPts} />

          <circle cx={curX} cy={curY} r="4.3" fill={badgeColor} stroke="var(--bg-elevated)" strokeWidth="1.5" />

          <text
            x={10}
            y={cPadT + cPlotH / 2}
            textAnchor="middle"
            fontSize="7.8"
            fill="var(--text-muted)"
            transform={`rotate(-90 10 ${cPadT + cPlotH / 2})`}
          >
            mL/d
          </text>
        </svg>
      </div>
    );
  }

  if (organ === 'sinus') {
    const sCurve = buildSinusDrainageCurve(sinusParams);
    const sPadT = 24;
    const sPadR = 16;
    const sPadB = 22;
    const sH = compact ? 136 : 158;
    const sPlotW = width - padL - sPadR;
    const sPlotH = sH - sPadT - sPadB;
    const xOfE = (e: number) => padL + (Math.min(100, Math.max(0, e)) / 100) * sPlotW;
    const yOfPct = (pct: number) => sPadT + (1 - Math.min(100, Math.max(0, pct)) / 100) * sPlotH;

    const condPts = sCurve
      .map((pt) => `${xOfE(pt.edemaPct).toFixed(1)},${yOfPct(pt.conductancePct).toFixed(1)}`)
      .join(' ');
    const clrPts = sCurve
      .map((pt) => `${xOfE(pt.edemaPct).toFixed(1)},${yOfPct(pt.clearancePct).toFixed(1)}`)
      .join(' ');

    const curX = xOfE(Math.round(sinusOut.swellingIndex * 100));
    const curY = yOfPct(sinusOut.ostiumPatencyPct);
    const isBlocked = sinusOut.ostiumPatencyPct < 30;
    const lineColor = isBlocked
      ? 'var(--arterial)'
      : sinusOut.stateId === 'allergic_rhinitis'
        ? '#b88220'
        : 'var(--accent-pine)';

    return (
      <div className="chart-card">
        <p className="chart-card-title">{title}</p>
        <svg viewBox={`0 0 ${width} ${sH}`} width="100%" role="img" aria-label={title}>
          <g transform={`translate(${padL}, 4)`}>
            <line x1="0" y1="6" x2="11" y2="6" stroke={lineColor} strokeWidth="2.2" />
            <text x="14" y="9" fontSize="7.7" fill="var(--text-secondary)">
              {lang === 'zh' ? 'r⁴ 窦口导通' : 'r⁴ OMC'}
            </text>
            <line x1="72" y1="6" x2="83" y2="6" stroke="#B88220" strokeWidth="1.6" strokeDasharray="3 2" />
            <text x="86" y="9" fontSize="7.7" fill="var(--text-secondary)">
              {lang === 'zh' ? '纤毛清运' : 'Clearance'}
            </text>
          </g>
          <text x={width - 8} y="13" textAnchor="end" fontSize="7.7" fontWeight="600" fill={lineColor}>
            {lang === 'zh'
              ? `窦口 ${sinusOut.ostiumPatencyPct}% · 纤毛 ${sinusOut.ciliaryBeatHz}Hz · ${sinusOut.sinusPressureMmHg > 0 ? '+' : ''}${sinusOut.sinusPressureMmHg}mmHg`
              : `OMC ${sinusOut.ostiumPatencyPct}% · ${sinusOut.ciliaryBeatHz}Hz · ${sinusOut.sinusPressureMmHg > 0 ? '+' : ''}${sinusOut.sinusPressureMmHg}mmHg`}
          </text>

          {/* Safe drainage zone (65% - 100%) */}
          <rect
            x={padL}
            y={yOfPct(100)}
            width={sPlotW}
            height={Math.max(2, yOfPct(65) - yOfPct(100))}
            fill="var(--accent-pine)"
            opacity="0.11"
          />

          {/* 28% Blockage cliff horizontal line */}
          <line
            x1={padL}
            y1={yOfPct(28)}
            x2={width - sPadR}
            y2={yOfPct(28)}
            stroke="#B84A39"
            strokeOpacity="0.72"
            strokeWidth="1.15"
            strokeDasharray="3.5 2.5"
          />
          <text x={width - sPadR - 2} y={yOfPct(28) - 2.5} textAnchor="end" fontSize="7.2" fill="#B84A39">
            {lang === 'zh' ? '28% 窦口堵塞陡崖' : '28% Blockage Cliff'}
          </text>

          {[0, 50, 100].map((v) => (
            <g key={v}>
              <line
                x1={padL}
                y1={yOfPct(v)}
                x2={width - sPadR}
                y2={yOfPct(v)}
                stroke="var(--border-subtle)"
                strokeWidth="0.9"
                strokeDasharray="2 2"
              />
              <text x={padL - 5} y={yOfPct(v) + 3} textAnchor="end" fontSize="7.8" fill="var(--text-muted)">
                {v}%
              </text>
            </g>
          ))}

          {[0, 25, 50, 75, 100].map((e) => (
            <text key={e} x={xOfE(e)} y={sH - 7} textAnchor="middle" fontSize="7.7" fill="var(--text-muted)">
              {e}%
            </text>
          ))}

          <polyline fill="none" stroke="#B88220" strokeWidth="1.6" strokeDasharray="3.5 2.5" strokeLinejoin="round" points={clrPts} />
          <polyline fill="none" stroke={lineColor} strokeWidth="2.3" strokeLinejoin="round" points={condPts} />

          <circle cx={curX} cy={curY} r="4.3" fill={lineColor} stroke="var(--bg-elevated)" strokeWidth="1.5" />

          <text
            x={10}
            y={sPadT + sPlotH / 2}
            textAnchor="middle"
            fontSize="7.8"
            fill="var(--text-muted)"
            transform={`rotate(-90 10 ${sPadT + sPlotH / 2})`}
          >
            {lang === 'zh' ? '导通 %' : 'Patency %'}
          </text>
        </svg>
      </div>
    );
  }

  if (organ === 'bladder') {
    const bCurve = computeBladderComplianceCurve(bladderParams.holdingHours);
    const bPadT = 24;
    const bPadR = 16;
    const bPadB = 22;
    const bH = compact ? 136 : 158;
    const bPlotW = width - padL - bPadR;
    const bPlotH = bH - bPadT - bPadB;
    const xOfVol = (v: number) => padL + (Math.min(650, Math.max(0, v)) / 650) * bPlotW;
    const yOfP = (p: number) => bPadT + (1 - Math.min(60, Math.max(0, p)) / 60) * bPlotH;

    const cmgPts = bCurve
      .map((pt) => `${xOfVol(pt.volumeMl).toFixed(1)},${yOfP(pt.pressureCmH2O).toFixed(1)}`)
      .join(' ');
    const kneeX = xOfVol(400);
    const curX = xOfVol(bladderOut.bladderVolumeMl);
    const curY = yOfP(bladderOut.intravesicalPressureCmH2O);
    const lineColor =
      bladderOut.stateId === 'stone_obstruction_pyelo'
        ? 'var(--arterial)'
        : bladderOut.stateId === 'acute_cystitis_spasm'
          ? '#c96b3b'
          : bladderOut.stateId === 'concentrated_crystals'
            ? '#b88220'
            : 'var(--accent-pine)';

    return (
      <div className="chart-card">
        <p className="chart-card-title">{title}</p>
        <svg viewBox={`0 0 ${width} ${bH}`} width="100%" role="img" aria-label={title}>
          <g transform={`translate(${padL}, 4)`}>
            <line x1="0" y1="6" x2="11" y2="6" stroke={lineColor} strokeWidth="2.2" />
            <text x="14" y="9" fontSize="7.7" fill="var(--text-secondary)">
              {lang === 'zh' ? '测压曲线' : 'CMG Curve'}
            </text>
            <line x1="66" y1="6" x2="77" y2="6" stroke="#B88220" strokeWidth="1.3" strokeDasharray="3 2" />
            <text x="80" y="9" fontSize="7.7" fill="var(--text-secondary)">
              {lang === 'zh' ? '400 mL 排尿阈' : '400 mL Knee'}
            </text>
          </g>
          <text x={width - 8} y="13" textAnchor="end" fontSize="7.7" fontWeight="600" fill={lineColor}>
            {lang === 'zh'
              ? `${bladderOut.bladderVolumeMl} mL · ${bladderOut.intravesicalPressureCmH2O} cmH₂O · RS ${bladderOut.oxalateSupersatIndex}`
              : `${bladderOut.bladderVolumeMl} mL · ${bladderOut.intravesicalPressureCmH2O} cmH2O · RS ${bladderOut.oxalateSupersatIndex}`}
          </text>

          {/* Laplace low-pressure compliance plateau zone (50-380 mL) */}
          <rect
            x={xOfVol(50)}
            y={bPadT}
            width={Math.max(4, xOfVol(380) - xOfVol(50))}
            height={bPlotH}
            fill="var(--accent-pine)"
            opacity="0.09"
          />
          <text x={(xOfVol(50) + xOfVol(380)) / 2} y={bPadT + 9} textAnchor="middle" fontSize="7.0" fill="var(--accent-pine)">
            {lang === 'zh' ? '拉普拉斯低压平台' : 'Laplace Plateau'}
          </text>

          {[0, 20, 40, 60].map((p) => (
            <g key={p}>
              <line
                x1={padL}
                y1={yOfP(p)}
                x2={width - bPadR}
                y2={yOfP(p)}
                stroke="var(--border-subtle)"
                strokeWidth="0.9"
                strokeDasharray="2 2"
              />
              <text x={padL - 5} y={yOfP(p) + 3} textAnchor="end" fontSize="7.6" fill="var(--text-muted)">
                {p}
              </text>
            </g>
          ))}

          {/* High-pressure warning horizontal line (28 cmH2O) */}
          <line
            x1={padL}
            y1={yOfP(28)}
            x2={width - bPadR}
            y2={yOfP(28)}
            stroke="#B84A39"
            strokeOpacity="0.72"
            strokeWidth="1.15"
            strokeDasharray="3.5 2.5"
          />
          <text x={padL + 3} y={yOfP(28) - 2.5} fontSize="7.1" fill="#B84A39">
            {lang === 'zh' ? '高压预警 28 cmH₂O' : 'High Pressure 28'}
          </text>

          {/* 400 mL Micturition reflex knee vertical line */}
          <line
            x1={kneeX}
            y1={bPadT}
            x2={kneeX}
            y2={bPadT + bPlotH}
            stroke="#B88220"
            strokeWidth="1.2"
            strokeDasharray="3.5 2.5"
          />

          {[0, 150, 300, 400, 550, 650].map((v) => (
            <text key={v} x={xOfVol(v)} y={bH - 7} textAnchor="middle" fontSize="7.5" fill="var(--text-muted)">
              {v}
            </text>
          ))}

          <polyline fill="none" stroke={lineColor} strokeWidth="2.3" strokeLinejoin="round" points={cmgPts} />
          <circle cx={curX} cy={curY} r="4.4" fill={lineColor} stroke="var(--bg-elevated)" strokeWidth="1.5" />

          <text
            x={10}
            y={bPadT + bPlotH / 2}
            textAnchor="middle"
            fontSize="7.4"
            fill="var(--text-muted)"
            transform={`rotate(-90 10 ${bPadT + bPlotH / 2})`}
          >
            cmH₂O
          </text>
        </svg>
      </div>
    );
  }

  if (organ === 'bone') {
    const bnCurve = computeBoneStrengthCurve(
      boneParams.calciumVitDSupplyPct,
      boneParams.remodelingImbalancePct
    );
    const bnPadT = 24;
    const bnPadR = 16;
    const bnPadB = 22;
    const bnH = compact ? 136 : 158;
    const bnPlotW = width - padL - bnPadR;
    const bnPlotH = bnH - bnPadT - bnPadB;
    const xOfT = (tVal: number) => padL + ((Math.min(1.0, Math.max(-3.6, tVal)) + 3.6) / 4.6) * bnPlotW;
    const yOfStr = (sVal: number) => bnPadT + (1 - (Math.min(115, Math.max(15, sVal)) - 15) / 100) * bnPlotH;

    const strPts = bnCurve
      .map((pt) => `${xOfT(pt.bmdTScore).toFixed(1)},${yOfStr(pt.compressiveStrengthPct).toFixed(1)}`)
      .join(' ');
    const osteopeniaX = xOfT(-1.0);
    const osteoX = xOfT(-2.5);
    const curX = xOfT(boneOut.bmdTScore);
    const curY = yOfStr(boneOut.compressiveStrengthPct);
    const lineColor =
      boneOut.stateId === 'fragility_fracture_risk'
        ? 'var(--arterial)'
        : boneOut.stateId === 'osteoporosis_thinning'
          ? '#c96b3b'
          : boneOut.stateId === 'osteopenia_warning'
            ? '#b88220'
            : 'var(--accent-pine)';

    return (
      <div className="chart-card">
        <p className="chart-card-title">{title}</p>
        <svg viewBox={`0 0 ${width} ${bnH}`} width="100%" role="img" aria-label={title}>
          <g transform={`translate(${padL}, 4)`}>
            <line x1="0" y1="6" x2="11" y2="6" stroke={lineColor} strokeWidth="2.2" />
            <text x="14" y="9" fontSize="7.6" fill="var(--text-secondary)">
              {lang === 'zh' ? '抗压强度(ρ²)' : 'Strength (ρ²)'}
            </text>
          </g>
          <text x={width - 8} y="13" textAnchor="end" fontSize="7.6" fontWeight="600" fill={lineColor}>
            {lang === 'zh'
              ? `T ${boneOut.bmdTScore > 0 ? `+${boneOut.bmdTScore}` : boneOut.bmdTScore} · 强度 ${boneOut.compressiveStrengthPct}% · 孔隙 ${boneOut.trabecularPorosityPct}%`
              : `T ${boneOut.bmdTScore > 0 ? `+${boneOut.bmdTScore}` : boneOut.bmdTScore} · Str ${boneOut.compressiveStrengthPct}% · Por ${boneOut.trabecularPorosityPct}%`}
          </text>

          {/* Healthy BMD zone (T >= -1.0) */}
          <rect
            x={osteopeniaX}
            y={bnPadT}
            width={Math.max(4, width - bnPadR - osteopeniaX)}
            height={bnPlotH}
            fill="var(--accent-pine)"
            opacity="0.10"
          />
          {/* Severe osteoporosis zone (T <= -2.5) */}
          <rect
            x={padL}
            y={bnPadT}
            width={Math.max(4, osteoX - padL)}
            height={bnPlotH}
            fill="var(--arterial)"
            opacity="0.08"
          />

          {[25, 50, 75, 100].map((v) => (
            <g key={v}>
              <line
                x1={padL}
                y1={yOfStr(v)}
                x2={width - bnPadR}
                y2={yOfStr(v)}
                stroke="var(--border-subtle)"
                strokeWidth="0.9"
                strokeDasharray="2 2"
              />
              <text x={padL - 5} y={yOfStr(v) + 3} textAnchor="end" fontSize="7.6" fill="var(--text-muted)">
                {v}%
              </text>
            </g>
          ))}

          {/* WHO T=-1.0 & T=-2.5 thresholds */}
          <line x1={osteopeniaX} y1={bnPadT} x2={osteopeniaX} y2={bnPadT + bnPlotH} stroke="#B88220" strokeWidth="1.2" strokeDasharray="3.5 2.5" />
          <text x={osteopeniaX + 2.5} y={bnPadT + 9} fontSize="7.0" fontWeight="600" fill="#a86d14">
            {lang === 'zh' ? 'T=-1.0 减量' : 'T=-1.0'}
          </text>

          <line x1={osteoX} y1={bnPadT} x2={osteoX} y2={bnPadT + bnPlotH} stroke="#B84A39" strokeWidth="1.2" strokeDasharray="3.5 2.5" />
          <text x={osteoX + 2.5} y={bnPadT + 9} fontSize="7.0" fontWeight="600" fill="#B84A39">
            {lang === 'zh' ? 'T=-2.5 疏松' : 'T=-2.5'}
          </text>

          {[-3.5, -2.5, -1.0, 0, 1.0].map((tv) => (
            <text key={tv} x={xOfT(tv)} y={bnH - 7} textAnchor="middle" fontSize="7.5" fill="var(--text-muted)">
              {tv > 0 ? `+${tv.toFixed(1)}` : tv.toFixed(1)}
            </text>
          ))}

          <polyline fill="none" stroke={lineColor} strokeWidth="2.3" strokeLinejoin="round" points={strPts} />
          <circle cx={curX} cy={curY} r="4.4" fill={lineColor} stroke="var(--bg-elevated)" strokeWidth="1.5" />

          <text
            x={10}
            y={bnPadT + bnPlotH / 2}
            textAnchor="middle"
            fontSize="7.6"
            fill="var(--text-muted)"
            transform={`rotate(-90 10 ${bnPadT + bnPlotH / 2})`}
          >
            {lang === 'zh' ? '强度 %' : 'Strength %'}
          </text>
        </svg>
      </div>
    );
  }

  if (organ === 'muscle') {
    const mCurve = computeMuscleRecoveryCurve(
      muscleParams.eccentricLoadPct,
      muscleParams.acuteCareMistakePct
    );
    const mPadT = 24;
    const mPadR = 16;
    const mPadB = 22;
    const mH = compact ? 136 : 158;
    const mPlotW = width - padL - mPadR;
    const mPlotH = mH - mPadT - mPadB;
    const xOfHr = (h: number) => padL + (Math.min(120, Math.max(0, h)) / 120) * mPlotW;
    const yOfPct = (pct: number) => mPadT + (1 - Math.min(100, Math.max(0, pct)) / 100) * mPlotH;

    const curPts = mCurve
      .map((pt) => `${xOfHr(pt.hoursPostExercise).toFixed(1)},${yOfPct(pt.currentSorenessEdemaPct).toFixed(1)}`)
      .join(' ');
    const basePts = mCurve
      .map((pt) => `${xOfHr(pt.hoursPostExercise).toFixed(1)},${yOfPct(pt.peaceLoveBaselinePct).toFixed(1)}`)
      .join(' ');

    const peakPt = mCurve.reduce(
      (best, pt) => (pt.currentSorenessEdemaPct > best.currentSorenessEdemaPct ? pt : best),
      mCurve[0]
    );
    const lineColor =
      muscleOut.stateId === 'acute_sprain_hematoma'
        ? 'var(--arterial)'
        : muscleOut.stateId === 'neurogenic_cramp'
          ? '#c96b3b'
          : muscleOut.stateId === 'doms_microtear'
            ? '#b88220'
            : 'var(--accent-pine)';

    return (
      <div className="chart-card">
        <p className="chart-card-title">{title}</p>
        <svg viewBox={`0 0 ${width} ${mH}`} width="100%" role="img" aria-label={title}>
          <g transform={`translate(${padL}, 4)`}>
            <line x1="0" y1="6" x2="11" y2="6" stroke={lineColor} strokeWidth="2.2" />
            <text x="14" y="9" fontSize="7.6" fill="var(--text-secondary)">
              {lang === 'zh' ? '当前处置' : 'Current'}
            </text>
            <line x1="58" y1="6" x2="69" y2="6" stroke="#3A6B7C" strokeWidth="1.6" strokeDasharray="3 2" />
            <text x="72" y="9" fontSize="7.6" fill="var(--text-secondary)">
              PEACE & LOVE
            </text>
          </g>
          <text x={width - 8} y="13" textAnchor="end" fontSize="7.6" fontWeight="600" fill={lineColor}>
            {lang === 'zh'
              ? `水肿 ${muscleOut.edemaIndexPct}% · 恢复 ${muscleOut.recoveryDays}天`
              : `Edema ${muscleOut.edemaIndexPct}% · ${muscleOut.recoveryDays}d`}
          </text>

          {/* 24-72h DOMS peak window */}
          <rect
            x={xOfHr(24)}
            y={mPadT}
            width={Math.max(4, xOfHr(72) - xOfHr(24))}
            height={mPlotH}
            fill="#B88220"
            opacity="0.10"
          />
          <text x={(xOfHr(24) + xOfHr(72)) / 2} y={mPadT + 9} textAnchor="middle" fontSize="7.0" fill="#9a6b15">
            {lang === 'zh' ? '24–72h DOMS 峰窗' : '24–72h DOMS Window'}
          </text>

          {[0, 50, 100].map((v) => (
            <g key={v}>
              <line
                x1={padL}
                y1={yOfPct(v)}
                x2={width - mPadR}
                y2={yOfPct(v)}
                stroke="var(--border-subtle)"
                strokeWidth="0.9"
                strokeDasharray="2 2"
              />
              <text x={padL - 5} y={yOfPct(v) + 3} textAnchor="end" fontSize="7.6" fill="var(--text-muted)">
                {v}%
              </text>
            </g>
          ))}

          {/* 45% DOMS & 70% Edema Escalation thresholds */}
          <line x1={padL} y1={yOfPct(45)} x2={width - mPadR} y2={yOfPct(45)} stroke="#B88220" strokeOpacity="0.65" strokeWidth="1" strokeDasharray="3 2.5" />
          <line x1={padL} y1={yOfPct(70)} x2={width - mPadR} y2={yOfPct(70)} stroke="#B84A39" strokeOpacity="0.72" strokeWidth="1.15" strokeDasharray="3.5 2.5" />
          <text x={width - mPadR - 2} y={yOfPct(70) - 2.5} textAnchor="end" fontSize="7.0" fill="#B84A39">
            {lang === 'zh' ? '70% 水肿恶化线' : '70% Edema Alert'}
          </text>

          {[0, 24, 48, 72, 96, 120].map((h) => (
            <text key={h} x={xOfHr(h)} y={mH - 7} textAnchor="middle" fontSize="7.5" fill="var(--text-muted)">
              {h}h
            </text>
          ))}

          <polyline fill="none" stroke="#3A6B7C" strokeWidth="1.65" strokeDasharray="3.5 2.5" strokeLinejoin="round" points={basePts} />
          <polyline fill="none" stroke={lineColor} strokeWidth="2.3" strokeLinejoin="round" points={curPts} />
          <circle
            cx={xOfHr(peakPt.hoursPostExercise)}
            cy={yOfPct(peakPt.currentSorenessEdemaPct)}
            r="4.3"
            fill={lineColor}
            stroke="var(--bg-elevated)"
            strokeWidth="1.5"
          />

          <text
            x={10}
            y={mPadT + mPlotH / 2}
            textAnchor="middle"
            fontSize="7.6"
            fill="var(--text-muted)"
            transform={`rotate(-90 10 ${mPadT + mPlotH / 2})`}
          >
            {lang === 'zh' ? '水肿/酸痛 %' : 'Edema/DOMS %'}
          </text>
        </svg>
      </div>
    );
  }

  if (organ === 'tumor') {
    // Tumor: Histological Progression vs. 5-Year Relative Survival (%) & Metastasis Risk (%)
    // with crisp golden vertical Basement Membrane Breach Threshold at progressionScore = 42
    const curve = computeTumorProgressionCurve();
    const tPadT = 26;
    const tPadR = 18;
    const tPadB = 24;
    const tH = compact ? 138 : 158;
    const tPlotW = width - padL - tPadR;
    const tPlotH = tH - tPadT - tPadB;
    const xOfS = (score: number) => padL + (Math.min(100, Math.max(0, score)) / 100) * tPlotW;
    const yOfPct = (pct: number) => tPadT + (1 - Math.min(100, Math.max(0, pct)) / 100) * tPlotH;

    const survPts = curve
      .map((pt) => `${xOfS(pt.progressionScore).toFixed(1)},${yOfPct(pt.fiveYearSurvivalPct).toFixed(1)}`)
      .join(' ');
    const metPts = curve
      .map((pt) => `${xOfS(pt.progressionScore).toFixed(1)},${yOfPct(pt.metastasisRiskPct).toFixed(1)}`)
      .join(' ');

    const bmX = xOfS(42);
    const curX = xOfS(tumorOut.progressionScore);
    const curSurvY = yOfPct(tumorOut.fiveYearSurvivalPct);
    const curMetY = yOfPct(tumorOut.metastasisRiskPct);
    const isBreached = tumorOut.progressionScore > 42;
    const dotColor =
      tumorOut.stateId === 'metastatic_advanced'
        ? 'var(--arterial)'
        : tumorOut.stateId === 'early_invasive'
          ? '#c97228'
          : tumorOut.stateId === 'carcinoma_in_situ'
            ? 'var(--gold)'
            : 'var(--accent-pine)';

    return (
      <div className="chart-card">
        <p className="chart-card-title">{title}</p>
        <svg viewBox={`0 0 ${width} ${tH}`} width="100%" role="img" aria-label={title}>
          <g transform={`translate(${padL}, 4)`}>
            <line x1="0" y1="6" x2="11" y2="6" stroke="var(--accent-pine)" strokeWidth="2.2" />
            <text x="14" y="9" fontSize="8.1" fill="var(--text-secondary)">
              {lang === 'zh' ? '5年生存窗' : '5-Yr Survival'}
            </text>
            <line
              x1="70"
              y1="6"
              x2="81"
              y2="6"
              stroke="var(--arterial)"
              strokeWidth="1.8"
              strokeDasharray="3 2"
            />
            <text x="84" y="9" fontSize="8.1" fill="var(--text-secondary)">
              {lang === 'zh' ? '转移风险' : 'Metastasis'}
            </text>
          </g>
          <text
            x={width - 8}
            y="13"
            textAnchor="end"
            fontSize="8.3"
            fontWeight="600"
            fill={isBreached ? dotColor : 'var(--accent-pine)'}
          >
            {lang === 'zh'
              ? `生存窗 ${tumorOut.fiveYearSurvivalPct}% · 转移 ${tumorOut.metastasisRiskPct}%`
              : `Surv ${tumorOut.fiveYearSurvivalPct}% · Met ${tumorOut.metastasisRiskPct}%`}
          </text>

          {/* Left safe/intercept zone (Intact Basement Membrane: Normal -> Stage 0 CIS) */}
          <rect
            x={padL}
            y={tPadT}
            width={Math.max(4, bmX - padL)}
            height={tPlotH}
            fill="var(--accent-pine)"
            opacity="0.09"
          />
          {/* Right invasive zone (Post-Breach Stage I-IV) */}
          <rect
            x={bmX}
            y={tPadT}
            width={Math.max(4, width - tPadR - bmX)}
            height={tPlotH}
            fill="var(--arterial)"
            opacity="0.07"
          />

          {[0, 25, 50, 75, 100].map((v) => (
            <g key={v}>
              <line
                x1={padL}
                y1={yOfPct(v)}
                x2={width - tPadR}
                y2={yOfPct(v)}
                stroke="var(--border-subtle)"
                strokeWidth="1"
                strokeDasharray={v === 0 ? undefined : '2 2'}
              />
              <text
                x={padL - 5}
                y={yOfPct(v) + 3.2}
                textAnchor="end"
                fontSize="7.9"
                fill="var(--text-muted)"
              >
                {v}%
              </text>
            </g>
          ))}

          {/* Golden Basement Membrane Dividing Line */}
          <line
            x1={bmX}
            y1={tPadT - 2}
            x2={bmX}
            y2={tH - tPadB}
            stroke="var(--gold)"
            strokeWidth="1.9"
            strokeDasharray="4 2.5"
          />
          <text
            x={bmX}
            y={tPadT - 5}
            textAnchor="middle"
            fontSize="7.8"
            fontWeight="700"
            fill="var(--gold)"
          >
            {lang === 'zh' ? '▼ 基底膜分界线' : '▼ Basement Membrane'}
          </text>

          <text x={padL + 6} y={tPadT + 14} fontSize="7.5" fontWeight="600" fill="var(--accent-pine)">
            {lang === 'zh' ? '原位/早筛黄金窗' : 'CIS / Early Window'}
          </text>
          <text
            x={width - tPadR - 5}
            y={tPadT + 14}
            textAnchor="end"
            fontSize="7.5"
            fontWeight="600"
            fill="var(--arterial)"
          >
            {lang === 'zh' ? '破膜浸润与转移' : 'Invasive & Spread'}
          </text>

          <polyline
            fill="none"
            stroke="var(--arterial)"
            strokeWidth="1.9"
            strokeDasharray="3.5 2"
            strokeLinejoin="round"
            points={metPts}
          />
          <polyline
            fill="none"
            stroke="var(--accent-pine)"
            strokeWidth="2.4"
            strokeLinejoin="round"
            points={survPts}
          />

          {/* Live operating point vertical marker */}
          <line
            x1={curX}
            y1={tPadT}
            x2={curX}
            y2={tH - tPadB}
            stroke={dotColor}
            strokeOpacity="0.45"
            strokeWidth="1.3"
            strokeDasharray="2.5 2"
          />
          <circle
            cx={curX}
            cy={curMetY}
            r="3.4"
            fill="var(--arterial)"
            stroke="var(--bg-elevated)"
            strokeWidth="1.3"
          />
          <circle
            cx={curX}
            cy={curSurvY}
            r="4.8"
            fill={dotColor}
            stroke="var(--bg-elevated)"
            strokeWidth="1.8"
          />

          <text x={xOfS(10)} y={tH - 6} textAnchor="middle" fontSize="8.0" fill="var(--text-muted)">
            {lang === 'zh' ? '正常' : 'Normal'}
          </text>
          <text x={xOfS(33)} y={tH - 6} textAnchor="middle" fontSize="8.0" fill="var(--text-muted)">
            {lang === 'zh' ? '0期原位' : 'Stage 0'}
          </text>
          <text x={xOfS(64)} y={tH - 6} textAnchor="middle" fontSize="8.0" fill="var(--text-muted)">
            {lang === 'zh' ? 'I–II期浸润' : 'Stage I–II'}
          </text>
          <text x={xOfS(90)} y={tH - 6} textAnchor="middle" fontSize="8.0" fill="var(--text-muted)">
            {lang === 'zh' ? 'III–IV晚期' : 'Stage III–IV'}
          </text>
        </svg>
      </div>
    );
  }

  if (organ === 'thyroid') {
    // Thyroid: HPT-Axis Inverse Log-Linear Feedback Curve (FT4 pmol/L vs Log10 Pituitary TSH mIU/L)
    const tCurve = computeThyroidFeedbackCurve();
    const tPadT = 24;
    const tPadR = 20;
    const tPadB = 22;
    const tH = compact ? 136 : 156;
    const tPlotW = width - padL - tPadR;
    const tPlotH = tH - tPadT - tPadB;
    const minFt4 = 4;
    const maxFt4 = 48;
    const xOfFt4 = (ft4: number) =>
      padL + (Math.min(maxFt4, Math.max(minFt4, ft4)) - minFt4) / (maxFt4 - minFt4) * tPlotW;
    // Log10 Y-axis: 0.01 (-2) at bottom -> 100 (+2) at top
    const yOfTsh = (tsh: number) => {
      const logVal = Math.log10(Math.min(100, Math.max(0.01, tsh)));
      const norm = (logVal - -2) / 4; // 0..1
      return tPadT + (1 - norm) * tPlotH;
    };

    const curvePts = tCurve
      .map((pt) => `${xOfFt4(pt.ft4PmolL).toFixed(1)},${yOfTsh(pt.tshMIUL).toFixed(1)}`)
      .join(' ');
    const curX = xOfFt4(thyroidOut.ft4PmolL);
    const curY = yOfTsh(thyroidOut.tshMIUL);
    const normX0 = xOfFt4(12);
    const normX1 = xOfFt4(22);
    const normY0 = yOfTsh(4.2);
    const normY1 = yOfTsh(0.4);
    const isAbnormal = thyroidOut.stateId !== 'euthyroid';
    const isStorm = thyroidOut.stateId === 'thyroid_storm';
    const dotColor = isStorm
      ? 'var(--arterial)'
      : thyroidOut.stateId === 'hyperthyroid'
        ? '#c97228'
        : thyroidOut.stateId === 'hypothyroid'
          ? 'var(--venous)'
          : 'var(--accent-pine)';

    return (
      <div className="chart-card">
        <p className="chart-card-title">{title}</p>
        <svg viewBox={`0 0 ${width} ${tH}`} width="100%" role="img" aria-label={title}>
          <g transform={`translate(${padL}, 4)`}>
            <line x1="0" y1="6" x2="11" y2="6" stroke="var(--accent-pine)" strokeWidth="2.2" />
            <text x="14" y="9" fontSize="8.2" fill="var(--text-secondary)">
              {lang === 'zh' ? 'TSH 反向曲线' : 'Inverse TSH'}
            </text>
            <rect x="78" y="2" width="9" height="8" rx="1.5" fill="var(--accent-pine)" opacity="0.22" />
            <text x="90" y="9" fontSize="8.2" fill="var(--text-secondary)">
              {lang === 'zh' ? '正常窗' : 'Normal'}
            </text>
          </g>
          <text
            x={width - 8}
            y="13"
            textAnchor="end"
            fontSize="8.4"
            fontWeight="600"
            fill={isAbnormal ? dotColor : 'var(--accent-pine)'}
          >
            {`FT4 ${thyroidOut.ft4PmolL} · TSH ${thyroidOut.tshMIUL}`}
          </text>

          {/* Normal euthyroid reference window (FT4 12-22, TSH 0.4-4.2) */}
          <rect
            x={normX0}
            y={normY0}
            width={Math.max(4, normX1 - normX0)}
            height={Math.max(4, normY1 - normY0)}
            fill="var(--accent-pine)"
            opacity="0.14"
            stroke="var(--accent-pine)"
            strokeOpacity="0.45"
            strokeWidth="0.8"
            strokeDasharray="2 2"
          />

          {/* Subtle corner zone hints: Top-Left Hypo vs Bottom-Right Hyper */}
          <text x={padL + 46} y={tPadT + 10} fontSize="7.6" fontWeight="600" fill="var(--venous)">
            {lang === 'zh' ? '甲减: FT4↓ TSH↑↑' : 'Hypo: FT4↓ TSH↑↑'}
          </text>
          <text
            x={width - tPadR - 4}
            y={tH - tPadB - 5}
            textAnchor="end"
            fontSize="7.6"
            fontWeight="600"
            fill="var(--arterial)"
          >
            {lang === 'zh' ? '甲亢: FT4↑ TSH→0' : 'Hyper: FT4↑ TSH→0'}
          </text>

          {[0.01, 0.1, 1, 10, 100].map((v) => (
            <g key={v}>
              <line
                x1={padL}
                y1={yOfTsh(v)}
                x2={width - tPadR}
                y2={yOfTsh(v)}
                stroke="var(--border-subtle)"
                strokeWidth="1"
                strokeDasharray={v === 0.01 ? undefined : '2 2'}
              />
              <text
                x={padL - 5}
                y={yOfTsh(v) + 3.2}
                textAnchor="end"
                fontSize="7.9"
                fill="var(--text-muted)"
              >
                {v < 1 ? v.toString() : v}
              </text>
            </g>
          ))}

          <polyline
            fill="none"
            stroke="var(--accent-pine)"
            strokeWidth="2.3"
            strokeLinejoin="round"
            points={curvePts}
          />

          {/* Current live point crosshairs */}
          <line
            x1={curX}
            y1={tPadT}
            x2={curX}
            y2={tH - tPadB}
            stroke={dotColor}
            strokeOpacity="0.45"
            strokeWidth="1.2"
            strokeDasharray="2.5 2"
          />
          <line
            x1={padL}
            y1={curY}
            x2={width - tPadR}
            y2={curY}
            stroke={dotColor}
            strokeOpacity="0.35"
            strokeWidth="1.1"
            strokeDasharray="2.5 2"
          />
          <circle
            cx={curX}
            cy={curY}
            r="4.8"
            fill={dotColor}
            stroke="var(--bg-elevated)"
            strokeWidth="1.8"
          />

          <text
            x={padL + tPlotW / 2}
            y={tH - 5}
            textAnchor="middle"
            fontSize="8.8"
            fill="var(--text-muted)"
          >
            {lang === 'zh'
              ? `游离甲状腺素 FT4 (pmol/L · 碘供给 ${thyroidParams.iodineSupplyPct}%)`
              : `Free T4 (pmol/L · Iodine ${thyroidParams.iodineSupplyPct}%)`}
          </text>
          <text
            x={10}
            y={tPadT + tPlotH / 2}
            textAnchor="middle"
            fontSize="8.1"
            fill="var(--text-muted)"
            transform={`rotate(-90 10 ${tPadT + tPlotH / 2})`}
          >
            TSH (log)
          </text>
        </svg>
      </div>
    );
  }

  if (organ === 'gallbladder') {
    // Gallbladder: Fasting Duration (2..24 h) vs Cholesterol Saturation Index (CSI, precipitation boundary = 1.0)
    const gbCurve = computeGallbladderSaturationCurve(gallbladderParams.mealFatGrams);
    const gPadT = 24;
    const gPadR = 18;
    const gPadB = 22;
    const gH = compact ? 136 : 156;
    const gPlotW = width - padL - gPadR;
    const gPlotH = gH - gPadT - gPadB;
    const minH = 2;
    const maxH = 24;
    const minCsi = 0.6;
    const maxCsi = 1.9;
    const xOfH = (h: number) =>
      padL + ((Math.min(maxH, Math.max(minH, h)) - minH) / (maxH - minH)) * gPlotW;
    const yOfCsi = (csi: number) =>
      gPadT + (1 - (Math.min(maxCsi, Math.max(minCsi, csi)) - minCsi) / (maxCsi - minCsi)) * gPlotH;

    const curvePts = gbCurve
      .map((pt) => `${xOfH(pt.fastingHours).toFixed(1)},${yOfCsi(pt.csiIndex).toFixed(1)}`)
      .join(' ');
    const curX = xOfH(gallbladderParams.fastingHours);
    const curY = yOfCsi(gallbladderOut.csiIndex);
    const yLimit = yOfCsi(1.0);
    const isUrgent = gallbladderOut.stateId === 'acute_cholangitis';
    const isColic = gallbladderOut.stateId === 'biliary_colic';
    const isSuper = gallbladderOut.csiIndex >= 1.0;
    const dotColor = isUrgent
      ? 'var(--arterial)'
      : isColic
        ? '#c97228'
        : isSuper
          ? '#b88220'
          : 'var(--accent-pine)';

    return (
      <div className="chart-card">
        <p className="chart-card-title">{title}</p>
        <svg viewBox={`0 0 ${width} ${gH}`} width="100%" role="img" aria-label={title}>
          <g transform={`translate(${padL}, 4)`}>
            <line x1="0" y1="6" x2="11" y2="6" stroke="var(--accent-pine)" strokeWidth="2.2" />
            <text x="14" y="9" fontSize="8.2" fill="var(--text-secondary)">
              {lang === 'zh' ? 'CSI 饱和曲线' : 'CSI Curve'}
            </text>
            <rect x="78" y="2" width="9" height="8" rx="1.5" fill="#b88220" opacity="0.22" />
            <text x="90" y="9" fontSize="8.2" fill="var(--text-secondary)">
              {lang === 'zh' ? '过饱和析石区' : 'Crystal Zone'}
            </text>
          </g>
          <text
            x={width - 8}
            y="13"
            textAnchor="end"
            fontSize="8.4"
            fontWeight="600"
            fill={dotColor}
          >
            {`CSI ${gallbladderOut.csiIndex.toFixed(2)} · ${gallbladderOut.concentrationFold}×`}
          </text>

          {/* Supersaturation crystal precipitation zone (CSI > 1.0) */}
          <rect
            x={padL}
            y={gPadT}
            width={gPlotW}
            height={Math.max(4, yLimit - gPadT)}
            fill="#b88220"
            opacity="0.11"
          />
          <line
            x1={padL}
            y1={yLimit}
            x2={width - gPadR}
            y2={yLimit}
            stroke="#b88220"
            strokeWidth="1.25"
            strokeDasharray="3 2.5"
          />
          <text
            x={padL + 6}
            y={yLimit - 4}
            fontSize="7.6"
            fontWeight="600"
            fill="#9b6a15"
          >
            {lang === 'zh' ? 'CSI = 1.0 胆固醇析晶边界' : 'CSI = 1.0 Precipitation Limit'}
          </text>

          {[0.7, 1.0, 1.3, 1.6].map((v) => (
            <g key={v}>
              <line
                x1={padL}
                y1={yOfCsi(v)}
                x2={width - gPadR}
                y2={yOfCsi(v)}
                stroke="var(--border-subtle)"
                strokeWidth="0.9"
                strokeDasharray="2 2"
              />
              <text
                x={padL - 5}
                y={yOfCsi(v) + 3.2}
                textAnchor="end"
                fontSize="7.9"
                fill="var(--text-muted)"
              >
                {v.toFixed(1)}
              </text>
            </g>
          ))}

          {[4, 8, 12, 16, 20, 24].map((h) => (
            <text
              key={h}
              x={xOfH(h)}
              y={gH - gPadB + 10}
              textAnchor="middle"
              fontSize="7.8"
              fill="var(--text-muted)"
            >
              {`${h}h`}
            </text>
          ))}

          <polyline
            fill="none"
            stroke="var(--accent-pine)"
            strokeWidth="2.3"
            strokeLinejoin="round"
            points={curvePts}
          />

          <line
            x1={curX}
            y1={gPadT}
            x2={curX}
            y2={gH - gPadB}
            stroke={dotColor}
            strokeOpacity="0.45"
            strokeWidth="1.2"
            strokeDasharray="2.5 2"
          />
          <line
            x1={padL}
            y1={curY}
            x2={width - gPadR}
            y2={curY}
            stroke={dotColor}
            strokeOpacity="0.35"
            strokeWidth="1.1"
            strokeDasharray="2.5 2"
          />
          <circle
            cx={curX}
            cy={curY}
            r="4.8"
            fill={dotColor}
            stroke="var(--bg-elevated)"
            strokeWidth="1.8"
          />

          <text
            x={padL + gPlotW / 2}
            y={gH - 3}
            textAnchor="middle"
            fontSize="8.5"
            fill="var(--text-muted)"
          >
            {lang === 'zh'
              ? `空腹滞留时长 (小时 · 单餐油脂 ${gallbladderParams.mealFatGrams}g)`
              : `Fasting Duration (h · Meal Fat ${gallbladderParams.mealFatGrams}g)`}
          </text>
          <text
            x={10}
            y={gPadT + gPlotH / 2}
            textAnchor="middle"
            fontSize="8.1"
            fill="var(--text-muted)"
            transform={`rotate(-90 10 ${gPadT + gPlotH / 2})`}
          >
            CSI
          </text>
        </svg>
      </div>
    );
  }

  if (organ === 'pelvis_male') {
    // Pelvis Male: Testicular Salvage Probability (%) vs Delay Hours (0-24 h) with 6h Golden Window
    const pmCurve = computeSalvageByHours(pelvisMaleParams);
    const pPadT = 24;
    const pPadR = 20;
    const pPadB = 22;
    const pH = compact ? 136 : 156;
    const pPlotW = width - padL - pPadR;
    const pPlotH = pH - pPadT - pPadB;
    const xOfH = (h: number) => padL + (Math.min(24, Math.max(0, h)) / 24) * pPlotW;
    const yOfPct = (pct: number) => pPadT + (1 - Math.min(100, Math.max(0, pct)) / 100) * pPlotH;

    const salvagePts = pmCurve
      .map((pt) => `${xOfH(pt.hours).toFixed(1)},${yOfPct(pt.salvageRatePct).toFixed(1)}`)
      .join(' ');
    const goldenX = xOfH(6);
    const critX = xOfH(12);
    const curX = xOfH(pelvisMaleParams.elapsedHours);
    const curY = yOfPct(pelvisMaleOut.salvageRatePct);

    return (
      <div className="chart-card">
        <p className="chart-card-title">{title}</p>
        <svg viewBox={`0 0 ${width} ${pH}`} width="100%" role="img" aria-label={title}>
          <g transform={`translate(${padL}, 4)`}>
            <line x1="0" y1="6" x2="11" y2="6" stroke="var(--accent-pine)" strokeWidth="2.2" />
            <text x="14" y="9" fontSize="8.3" fill="var(--text-secondary)">
              {lang === 'zh' ? '保睾存活率' : 'Salvage %'}
            </text>
            <line x1="74" y1="6" x2="85" y2="6" stroke="var(--gold)" strokeWidth="1.6" strokeDasharray="3 2" />
            <text x="88" y="9" fontSize="8.3" fill="var(--text-secondary)">
              {lang === 'zh' ? '6h 黄金窗' : '6h Golden'}
            </text>
          </g>
          <text
            x={width - 8}
            y="13"
            textAnchor="end"
            fontSize="8.6"
            fontWeight="600"
            fill={pelvisMaleOut.salvageRatePct < 60 ? 'var(--arterial)' : 'var(--accent-pine)'}
          >
            {`${pelvisMaleOut.salvageRatePct}%`}
          </text>

          {/* Golden 0-6h safe tint & >12h necrosis tint */}
          <rect
            x={padL}
            y={pPadT}
            width={Math.max(0, goldenX - padL)}
            height={pPlotH}
            fill="var(--accent-pine)"
            opacity="0.06"
          />
          <rect
            x={critX}
            y={pPadT}
            width={Math.max(0, width - pPadR - critX)}
            height={pPlotH}
            fill="var(--arterial)"
            opacity="0.07"
          />

          {[0, 50, 100].map((v) => (
            <g key={v}>
              <line
                x1={padL}
                y1={yOfPct(v)}
                x2={width - pPadR}
                y2={yOfPct(v)}
                stroke="var(--border-subtle)"
                strokeWidth="1"
                strokeDasharray={v === 0 ? undefined : '2 2'}
              />
              <text
                x={padL - 5}
                y={yOfPct(v) + 3.5}
                textAnchor="end"
                fontSize="8.4"
                fill="var(--text-muted)"
              >
                {v}%
              </text>
            </g>
          ))}

          <line
            x1={goldenX}
            y1={pPadT}
            x2={goldenX}
            y2={pH - pPadB}
            stroke="var(--gold)"
            strokeOpacity="0.8"
            strokeDasharray="3 2"
          />
          <text x={goldenX + 3} y={pPadT + 10} fontSize="7.9" fill="var(--gold)">
            6h
          </text>

          <line
            x1={critX}
            y1={pPadT}
            x2={critX}
            y2={pH - pPadB}
            stroke="var(--arterial)"
            strokeOpacity="0.6"
            strokeDasharray="3 2"
          />
          <text x={critX + 3} y={pPadT + 10} fontSize="7.9" fill="var(--arterial)">
            12h
          </text>

          <polyline
            fill="none"
            stroke={pelvisMaleOut.salvageRatePct < 60 ? 'var(--arterial)' : 'var(--accent-pine)'}
            strokeWidth="2.3"
            strokeLinejoin="round"
            points={salvagePts}
          />

          <line
            x1={curX}
            y1={pPadT}
            x2={curX}
            y2={pH - pPadB}
            stroke="var(--text-primary)"
            strokeOpacity="0.45"
            strokeWidth="1.2"
          />
          <circle
            cx={curX}
            cy={curY}
            r="4.6"
            fill={pelvisMaleOut.salvageRatePct < 60 ? 'var(--arterial)' : 'var(--accent-pine)'}
            stroke="var(--bg-elevated)"
            strokeWidth="1.8"
          />

          <text
            x={padL + pPlotW / 2}
            y={pH - 5}
            textAnchor="middle"
            fontSize="8.8"
            fill="var(--text-muted)"
          >
            {lang === 'zh'
              ? `发病延误时间 (0–24 小时 · 当前扭转 ${pelvisMaleParams.torsionAngleDeg}°)`
              : `Delay Since Onset (0–24 h · Torsion ${pelvisMaleParams.torsionAngleDeg}°)`}
          </text>
          <text
            x={10}
            y={pPadT + pPlotH / 2}
            textAnchor="middle"
            fontSize="8.2"
            fill="var(--text-muted)"
            transform={`rotate(-90 10 ${pPadT + pPlotH / 2})`}
          >
            %
          </text>
        </svg>
      </div>
    );
  }

  if (organ === 'pelvis_female') {
    // Pelvis Female: Cumulative Pelvic Hemoperitoneum (mL) & Shock Index across 0-12 h delay
    const pfCurve = computeBleedTrajectory(pelvisFemaleParams);
    const fPadT = 24;
    const fPadR = 20;
    const fPadB = 22;
    const fH = compact ? 136 : 156;
    const fPlotW = width - padL - fPadR;
    const fPlotH = fH - fPadT - fPadB;
    const maxMl = 1600;
    const xOfH = (h: number) => padL + (Math.min(12, Math.max(0, h)) / 12) * fPlotW;
    const yOfMl = (ml: number) => fPadT + (1 - Math.min(maxMl, Math.max(0, ml)) / maxMl) * fPlotH;

    const bleedPts = pfCurve
      .map((pt) => `${xOfH(pt.hours).toFixed(1)},${yOfMl(pt.hemoperitoneumMl).toFixed(1)}`)
      .join(' ');
    const tenesmusY = yOfMl(400);
    const shockY = yOfMl(1000);
    const curX = xOfH(pelvisFemaleParams.delayHours);
    const curY = yOfMl(pelvisFemaleOut.hemoperitoneumMl);

    return (
      <div className="chart-card">
        <p className="chart-card-title">{title}</p>
        <svg viewBox={`0 0 ${width} ${fH}`} width="100%" role="img" aria-label={title}>
          <g transform={`translate(${padL}, 4)`}>
            <line x1="0" y1="6" x2="11" y2="6" stroke="var(--arterial)" strokeWidth="2.2" />
            <text x="14" y="9" fontSize="8.3" fill="var(--text-secondary)">
              {lang === 'zh' ? '盆腔累计积血' : 'Pelvic Blood (mL)'}
            </text>
            <line x1="88" y1="6" x2="99" y2="6" stroke="var(--gold)" strokeWidth="1.6" strokeDasharray="3 2" />
            <text x="102" y="9" fontSize="8.3" fill="var(--text-secondary)">
              {lang === 'zh' ? '肛门坠胀线' : '400mL Alert'}
            </text>
          </g>
          <text
            x={width - 8}
            y="13"
            textAnchor="end"
            fontSize="8.5"
            fontWeight="600"
            fill={pelvisFemaleOut.hemoperitoneumMl >= 400 ? 'var(--arterial)' : 'var(--accent-pine)'}
          >
            {`${pelvisFemaleOut.hemoperitoneumMl} mL · SI ${pelvisFemaleOut.shockIndex}`}
          </text>

          <rect
            x={padL}
            y={fPadT}
            width={fPlotW}
            height={Math.max(0, shockY - fPadT)}
            fill="var(--arterial)"
            opacity="0.075"
          />

          {[0, 400, 800, 1200, 1600].map((v) => (
            <g key={v}>
              <line
                x1={padL}
                y1={yOfMl(v)}
                x2={width - fPadR}
                y2={yOfMl(v)}
                stroke="var(--border-subtle)"
                strokeWidth="1"
                strokeDasharray={v === 0 ? undefined : '2 2'}
              />
              <text
                x={padL - 5}
                y={yOfMl(v) + 3.5}
                textAnchor="end"
                fontSize="8.1"
                fill="var(--text-muted)"
              >
                {v}
              </text>
            </g>
          ))}

          <line
            x1={padL}
            y1={tenesmusY}
            x2={width - fPadR}
            y2={tenesmusY}
            stroke="var(--gold)"
            strokeOpacity="0.72"
            strokeDasharray="3 2"
          />
          <line
            x1={padL}
            y1={shockY}
            x2={width - fPadR}
            y2={shockY}
            stroke="var(--arterial)"
            strokeOpacity="0.65"
            strokeDasharray="3 2"
          />
          <text x={width - fPadR - 3} y={shockY - 3} textAnchor="end" fontSize="7.7" fill="var(--arterial)">
            {lang === 'zh' ? '1000 mL 失血休克红线' : '1000 mL Shock Cliff'}
          </text>

          <polyline
            fill="none"
            stroke="var(--arterial)"
            strokeWidth="2.3"
            strokeLinejoin="round"
            points={bleedPts}
          />

          <line
            x1={curX}
            y1={fPadT}
            x2={curX}
            y2={fH - fPadB}
            stroke="var(--text-primary)"
            strokeOpacity="0.45"
            strokeWidth="1.2"
          />
          <circle
            cx={curX}
            cy={curY}
            r="4.6"
            fill={pelvisFemaleOut.hemoperitoneumMl >= 400 ? 'var(--arterial)' : 'var(--accent-pine)'}
            stroke="var(--bg-elevated)"
            strokeWidth="1.8"
          />

          <text
            x={padL + fPlotW / 2}
            y={fH - 5}
            textAnchor="middle"
            fontSize="8.8"
            fill="var(--text-muted)"
          >
            {lang === 'zh'
              ? `吃止痛药硬忍延误时间 (0–12 小时 · 周期第 ${pelvisFemaleParams.cycleDay} 天)`
              : `Delay Hours (0–12 h · Cycle Day ${pelvisFemaleParams.cycleDay})`}
          </text>
          <text
            x={10}
            y={fPadT + fPlotH / 2}
            textAnchor="middle"
            fontSize="8.2"
            fill="var(--text-muted)"
            transform={`rotate(-90 10 ${fPadT + fPlotH / 2})`}
          >
            mL
          </text>
        </svg>
      </div>
    );
  }

  // Spine: Lumbar Flexion Angle (0-60 deg) vs Intradiscal Pressure (MPa): Straight-Leg Lever vs Hip-Hinge Squat
  const sCurve = computeDiscPressureCurve(spineParams);
  const sPadT = 24;
  const sPadR = 20;
  const sPadB = 22;
  const sH = compact ? 136 : 156;
  const sPlotW = width - padL - sPadR;
  const sPlotH = sH - sPadT - sPadB;
  const maxDeg = 60;
  const maxMpa = 2.6;
  const xOfDeg = (d: number) => padL + (Math.min(maxDeg, Math.max(0, d)) / maxDeg) * sPlotW;
  const yOfMpa = (m: number) => sPadT + (1 - Math.min(maxMpa, Math.max(0, m)) / maxMpa) * sPlotH;

  const straightPts = sCurve
    .map((pt) => `${xOfDeg(pt.flexionDeg).toFixed(1)},${yOfMpa(pt.straightLegMpa).toFixed(1)}`)
    .join(' ');
  const hingePts = sCurve
    .map((pt) => `${xOfDeg(pt.flexionDeg).toFixed(1)},${yOfMpa(pt.hipHingeMpa).toFixed(1)}`)
    .join(' ');
  const curDegX = xOfDeg(Math.max(0, spineParams.lumbarFlexionDeg));
  const curMpaY = yOfMpa(spineOut.intradiscalPressureMpa);
  const overloadY = yOfMpa(1.5);

  return (
    <div className="chart-card">
      <p className="chart-card-title">{title}</p>
      <svg viewBox={`0 0 ${width} ${sH}`} width="100%" role="img" aria-label={title}>
        <g transform={`translate(${padL}, 4)`}>
          <line x1="0" y1="6" x2="11" y2="6" stroke="var(--arterial)" strokeWidth="2.2" />
          <text x="14" y="9" fontSize="8.2" fill="var(--text-secondary)">
            {lang === 'zh' ? '直腿弯腰杠杆' : 'Straight-Leg'}
          </text>
          <line
            x1="82"
            y1="6"
            x2="93"
            y2="6"
            stroke="var(--accent-pine)"
            strokeWidth="1.9"
            strokeDasharray="3 2"
          />
          <text x="96" y="9" fontSize="8.2" fill="var(--text-secondary)">
            {lang === 'zh' ? '屈髋屈膝护腰' : 'Hip-Hinge'}
          </text>
        </g>
        <text
          x={width - 8}
          y="13"
          textAnchor="end"
          fontSize="8.5"
          fontWeight="600"
          fill={spineOut.intradiscalPressureMpa >= 1.45 ? 'var(--arterial)' : 'var(--accent-pine)'}
        >
          {`${spineOut.intradiscalPressureMpa.toFixed(2)} MPa · ${spineOut.posteriorBulgeMm} mm`}
        </text>

        <rect
          x={padL}
          y={sPadT}
          width={sPlotW}
          height={Math.max(0, overloadY - sPadT)}
          fill="var(--arterial)"
          opacity="0.06"
        />

        {[0, 0.5, 1.0, 1.5, 2.0, 2.5].map((v) => (
          <g key={v}>
            <line
              x1={padL}
              y1={yOfMpa(v)}
              x2={width - sPadR}
              y2={yOfMpa(v)}
              stroke="var(--border-subtle)"
              strokeWidth="1"
              strokeDasharray={v === 0 ? undefined : '2 2'}
            />
            <text
              x={padL - 5}
              y={yOfMpa(v) + 3.5}
              textAnchor="end"
              fontSize="8.3"
              fill="var(--text-muted)"
            >
              {v.toFixed(1)}
            </text>
          </g>
        ))}

        <line
          x1={padL}
          y1={overloadY}
          x2={width - sPadR}
          y2={overloadY}
          stroke="var(--gold)"
          strokeOpacity="0.72"
          strokeDasharray="3 2.5"
        />
        <text x={width - sPadR - 3} y={overloadY - 3} textAnchor="end" fontSize="7.8" fill="var(--gold)">
          {lang === 'zh' ? '1.5 MPa 后外侧过载警戒' : '1.5 MPa Annular Overload'}
        </text>

        <polyline
          fill="none"
          stroke="var(--accent-pine)"
          strokeWidth="2.0"
          strokeDasharray="4 2.5"
          points={hingePts}
        />
        <polyline
          fill="none"
          stroke="var(--arterial)"
          strokeWidth="2.2"
          strokeLinejoin="round"
          points={straightPts}
        />

        <line
          x1={curDegX}
          y1={sPadT}
          x2={curDegX}
          y2={sH - sPadB}
          stroke="var(--text-primary)"
          strokeOpacity="0.45"
          strokeWidth="1.2"
        />
        <circle
          cx={curDegX}
          cy={curMpaY}
          r="4.6"
          fill={spineOut.intradiscalPressureMpa >= 1.45 ? 'var(--arterial)' : 'var(--accent-pine)'}
          stroke="var(--bg-elevated)"
          strokeWidth="1.8"
        />

        <text
          x={padL + sPlotW / 2}
          y={sH - 5}
          textAnchor="middle"
          fontSize="9"
          fill="var(--text-muted)"
        >
          {lang === 'zh' ? '腰椎前屈 / 塌腰角度 (0°–60°)' : 'Lumbar Flexion / Slouch Angle (0°–60°)'}
        </text>
        <text
          x={10}
          y={sPadT + sPlotH / 2}
          textAnchor="middle"
          fontSize="8.3"
          fill="var(--text-muted)"
          transform={`rotate(-90 10 ${sPadT + sPlotH / 2})`}
        >
          MPa
        </text>
      </svg>
    </div>
  );
};
