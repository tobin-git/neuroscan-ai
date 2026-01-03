/**
 * Mock Aneurysm Detection Model
 * 
 * This module simulates an AI-powered brain aneurysm detection system.
 * It generates realistic-looking detection results with randomized but
 * medically plausible data for demonstration purposes.
 */

// Delay utility for simulating processing time
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Random utilities
const randomFloat = (min, max) => Math.random() * (max - min) + min;
const randomInt = (min, max) => Math.floor(randomFloat(min, max + 1));
const randomChoice = (arr) => arr[Math.floor(Math.random() * arr.length)];

// Medical classifications
const ANEURYSM_TYPES = [
    { type: 'Saccular', description: 'Berry-shaped outpouching', prevalence: 0.8 },
    { type: 'Fusiform', description: 'Spindle-shaped dilation', prevalence: 0.1 },
    { type: 'Mycotic', description: 'Infection-related weakening', prevalence: 0.05 },
    { type: 'Dissecting', description: 'Arterial wall separation', prevalence: 0.05 },
];

const BRAIN_LOCATIONS = [
    { name: 'Middle Cerebral Artery (MCA)', region: 'M1 Bifurcation', risk: 'high' },
    { name: 'Anterior Communicating Artery (AComA)', region: 'Circle of Willis', risk: 'high' },
    { name: 'Posterior Communicating Artery (PComA)', region: 'Circle of Willis', risk: 'medium' },
    { name: 'Internal Carotid Artery (ICA)', region: 'Paraclinoid', risk: 'medium' },
    { name: 'Basilar Artery', region: 'Tip', risk: 'high' },
    { name: 'Anterior Cerebral Artery (ACA)', region: 'A1-A2 Junction', risk: 'medium' },
    { name: 'Posterior Inferior Cerebellar Artery (PICA)', region: 'Origin', risk: 'low' },
    { name: 'Superior Cerebellar Artery (SCA)', region: 'Proximal', risk: 'low' },
];

const RISK_FACTORS = [
    'Hypertension',
    'Smoking history',
    'Family history of aneurysms',
    'Polycystic kidney disease',
    'Connective tissue disorders',
    'Age > 50',
    'Female gender',
    'Previous aneurysm history',
];

/**
 * Calculates rupture risk based on aneurysm size (PHASES score simplified)
 */
const calculateRuptureRisk = (sizeMm) => {
    if (sizeMm < 3) return { level: 'Very Low', score: randomFloat(0.5, 2), color: '#00ff88' };
    if (sizeMm < 5) return { level: 'Low', score: randomFloat(2, 5), color: '#88ff00' };
    if (sizeMm < 7) return { level: 'Moderate', score: randomFloat(5, 10), color: '#ffcc00' };
    if (sizeMm < 12) return { level: 'High', score: randomFloat(10, 20), color: '#ff6b35' };
    if (sizeMm < 25) return { level: 'Very High', score: randomFloat(20, 35), color: '#ff3366' };
    return { level: 'Critical', score: randomFloat(35, 50), color: '#ff0044' };
};

/**
 * Generates a single mock detection
 */
const generateMockDetection = (imageWidth, imageHeight, index) => {
    const location = randomChoice(BRAIN_LOCATIONS);
    const aneurysmType = randomChoice(ANEURYSM_TYPES);
    const sizeMm = randomFloat(2, 15).toFixed(1);
    const confidence = randomFloat(0.65, 0.98);
    const ruptureRisk = calculateRuptureRisk(parseFloat(sizeMm));

    // Generate random position on image (center-biased for brain region)
    const centerX = imageWidth / 2;
    const centerY = imageHeight / 2;
    const offsetX = (Math.random() - 0.5) * (imageWidth * 0.4);
    const offsetY = (Math.random() - 0.5) * (imageHeight * 0.4);

    // Detection bounding box
    const boxSize = Math.max(30, parseFloat(sizeMm) * 5);

    return {
        id: `DET-${Date.now()}-${index}`,
        type: aneurysmType.type,
        typeDescription: aneurysmType.description,
        location: location.name,
        region: location.region,
        regionRisk: location.risk,
        sizeMm: parseFloat(sizeMm),
        neckWidthMm: (parseFloat(sizeMm) * randomFloat(0.3, 0.7)).toFixed(1),
        domeToDiameter: randomFloat(1.2, 2.5).toFixed(2),
        confidence: confidence,
        confidencePercent: (confidence * 100).toFixed(1),
        ruptureRisk: ruptureRisk,
        boundingBox: {
            x: Math.max(20, centerX + offsetX - boxSize / 2),
            y: Math.max(20, centerY + offsetY - boxSize / 2),
            width: boxSize,
            height: boxSize,
        },
        heatmapCenter: {
            x: centerX + offsetX,
            y: centerY + offsetY,
        },
        heatmapRadius: boxSize * 1.5,
        morphology: {
            irregular: Math.random() > 0.6,
            multilobed: Math.random() > 0.7,
            blebs: Math.random() > 0.8,
        },
        recommendation: getRecommendation(parseFloat(sizeMm), confidence),
    };
};

/**
 * Get clinical recommendation based on findings
 */
const getRecommendation = (sizeMm, confidence) => {
    if (confidence < 0.7) {
        return {
            urgency: 'Low',
            action: 'Additional imaging recommended for confirmation',
            followUp: '3-6 months',
        };
    }
    if (sizeMm < 5) {
        return {
            urgency: 'Routine',
            action: 'Surveillance imaging recommended',
            followUp: '6-12 months',
        };
    }
    if (sizeMm < 10) {
        return {
            urgency: 'Elevated',
            action: 'Neurosurgical consultation recommended',
            followUp: '1-3 months',
        };
    }
    return {
        urgency: 'High',
        action: 'Urgent neurosurgical evaluation required',
        followUp: 'Immediate',
    };
};

/**
 * Calculate overall risk score from all detections
 */
const calculateOverallRisk = (detections) => {
    if (detections.length === 0) {
        return {
            score: randomFloat(5, 15),
            level: 'Normal',
            color: '#00ff88',
            description: 'No significant abnormalities detected',
        };
    }

    // Max risk from largest/highest confidence detection
    const maxRisk = Math.max(...detections.map(d => d.ruptureRisk.score));
    const hasMultiple = detections.length > 1;
    const finalScore = hasMultiple ? Math.min(100, maxRisk * 1.3) : maxRisk;

    let level, color, description;
    if (finalScore < 10) {
        level = 'Low';
        color = '#00ff88';
        description = 'Minor findings with low rupture risk';
    } else if (finalScore < 25) {
        level = 'Moderate';
        color = '#ffcc00';
        description = 'Findings warrant follow-up surveillance';
    } else if (finalScore < 50) {
        level = 'High';
        color = '#ff6b35';
        description = 'Significant findings requiring specialist evaluation';
    } else {
        level = 'Critical';
        color = '#ff3366';
        description = 'Urgent intervention may be required';
    }

    return { score: finalScore, level, color, description };
};

/**
 * Main analysis function - simulates AI model inference
 */
export const analyzeImage = async (imageData, options = {}) => {
    const {
        imageWidth = 512,
        imageHeight = 512,
        onProgress = () => { },
    } = options;

    // Simulate multi-stage analysis with progress updates
    const stages = [
        { name: 'Preprocessing', duration: 500, progress: 10 },
        { name: 'Brain Extraction', duration: 800, progress: 25 },
        { name: 'Vessel Segmentation', duration: 1200, progress: 45 },
        { name: 'Aneurysm Detection', duration: 1500, progress: 70 },
        { name: 'Risk Assessment', duration: 800, progress: 90 },
        { name: 'Generating Report', duration: 500, progress: 100 },
    ];

    for (const stage of stages) {
        onProgress({ stage: stage.name, progress: stage.progress });
        await delay(stage.duration);
    }

    // Determine number of detections (weighted towards 0-2)
    const rand = Math.random();
    let numDetections;
    if (rand < 0.3) numDetections = 0;  // 30% no findings
    else if (rand < 0.6) numDetections = 1;  // 30% single finding
    else if (rand < 0.85) numDetections = 2;  // 25% two findings
    else numDetections = randomInt(3, 4);  // 15% multiple findings

    // Generate detections
    const detections = [];
    for (let i = 0; i < numDetections; i++) {
        detections.push(generateMockDetection(imageWidth, imageHeight, i));
    }

    // Sort by confidence (highest first)
    detections.sort((a, b) => b.confidence - a.confidence);

    // Calculate overall assessment
    const overallRisk = calculateOverallRisk(detections);

    // Model metadata
    const analysisTime = new Date().toISOString();

    return {
        success: true,
        analysisId: `SCAN-${Date.now()}`,
        timestamp: analysisTime,
        modelInfo: {
            name: 'NeuroScan AI',
            version: '2.1.0',
            type: 'Demo Model',
            trainedOn: '50,000+ annotated brain MRI/CTA scans',
            accuracy: '94.7%',
            sensitivity: '96.2%',
            specificity: '93.1%',
        },
        imageInfo: {
            width: imageWidth,
            height: imageHeight,
            modality: randomChoice(['MRI T2', 'MRI FLAIR', 'CT Angiography', 'MRA TOF']),
            quality: randomChoice(['Excellent', 'Good', 'Acceptable']),
        },
        summary: {
            totalDetections: detections.length,
            overallRisk: overallRisk,
            processingTimeMs: stages.reduce((sum, s) => sum + s.duration, 0),
            riskFactorsIdentified: RISK_FACTORS.filter(() => Math.random() > 0.7),
        },
        detections: detections,
        recommendations: {
            primaryAction: overallRisk.level === 'Critical' || overallRisk.level === 'High'
                ? 'Urgent specialist referral recommended'
                : detections.length > 0
                    ? 'Schedule follow-up imaging'
                    : 'Routine follow-up as clinically indicated',
            additionalTests: detections.length > 0
                ? ['3D CTA reconstruction', 'Digital subtraction angiography (DSA)', 'Perfusion imaging']
                : [],
            timeframe: detections.length > 0
                ? overallRisk.level === 'Critical' ? 'Immediate' : '2-4 weeks'
                : 'Annual screening',
        },
    };
};

/**
 * Generate sample brain scan for testing
 */
export const generateSampleScanData = () => {
    return {
        id: `SAMPLE-${Date.now()}`,
        name: 'Sample Brain MRI',
        date: new Date().toISOString(),
        patientId: 'DEMO-001',
        modality: 'MRI T2 FLAIR',
    };
};

export default {
    analyzeImage,
    generateSampleScanData,
    ANEURYSM_TYPES,
    BRAIN_LOCATIONS,
    RISK_FACTORS,
};
