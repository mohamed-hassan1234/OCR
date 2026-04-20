let cvPromise;

const getCv = async () => {
  if (!cvPromise) {
    cvPromise = import('@techstark/opencv-js').then((module) => {
      const cv = module.default || module;

      return new Promise((resolve) => {
        if (cv?.Mat) {
          resolve(cv);
          return;
        }

        cv.onRuntimeInitialized = () => resolve(cv);
      });
    });
  }

  return cvPromise;
};

const createCanvasFromVideo = (videoElement) => {
  const canvas = document.createElement('canvas');
  canvas.width = videoElement.videoWidth;
  canvas.height = videoElement.videoHeight;

  const context = canvas.getContext('2d');
  context.drawImage(videoElement, 0, 0, canvas.width, canvas.height);

  return canvas;
};

const distanceBetween = (pointA, pointB) => Math.hypot(pointA.x - pointB.x, pointA.y - pointB.y);

const orderPoints = (points = []) => {
  const sortedBySum = [...points].sort((a, b) => a.x + a.y - (b.x + b.y));
  const sortedByDiff = [...points].sort((a, b) => a.y - a.x - (b.y - b.x));

  return [sortedBySum[0], sortedByDiff[0], sortedBySum[3], sortedByDiff[3]];
};

const getPointsFromApprox = (approx) => {
  const points = [];

  for (let index = 0; index < approx.rows; index += 1) {
    const point = approx.intPtr(index, 0);
    points.push({ x: point[0], y: point[1] });
  }

  return orderPoints(points);
};

const drawMatToDataUrl = (cv, mat) => {
  const canvas = document.createElement('canvas');
  canvas.width = mat.cols;
  canvas.height = mat.rows;
  cv.imshow(canvas, mat);
  return canvas.toDataURL('image/jpeg', 0.95);
};

const processCanvas = async (sourceCanvas) => {
  const cv = await getCv();
  const rawImage = sourceCanvas.toDataURL('image/jpeg', 0.92);
  const mats = [];

  const track = (mat) => {
    mats.push(mat);
    return mat;
  };

  try {
    const src = track(cv.imread(sourceCanvas));
    const gray = track(new cv.Mat());
    const blurred = track(new cv.Mat());
    const edged = track(new cv.Mat());
    const contours = track(new cv.MatVector());
    const hierarchy = track(new cv.Mat());

    cv.cvtColor(src, gray, cv.COLOR_RGBA2GRAY);
    cv.GaussianBlur(gray, blurred, new cv.Size(5, 5), 0);
    cv.Canny(blurred, edged, 75, 200);
    cv.findContours(edged, contours, hierarchy, cv.RETR_EXTERNAL, cv.CHAIN_APPROX_SIMPLE);

    const minimumArea = src.rows * src.cols * 0.2;
    let bestApprox = null;
    let bestArea = 0;

    for (let index = 0; index < contours.size(); index += 1) {
      const contour = contours.get(index);
      const perimeter = cv.arcLength(contour, true);
      const approx = new cv.Mat();
      cv.approxPolyDP(contour, approx, 0.02 * perimeter, true);
      const area = cv.contourArea(contour);

      if (approx.rows === 4 && area > minimumArea && area > bestArea) {
        if (bestApprox) {
          bestApprox.delete();
        }
        bestApprox = approx;
        bestArea = area;
      } else {
        approx.delete();
      }

      contour.delete();
    }

    let processedMat = null;
    let overlayPoints = [];

    if (bestApprox) {
      overlayPoints = getPointsFromApprox(bestApprox);
      const [topLeft, topRight, bottomRight, bottomLeft] = overlayPoints;
      const widthTop = distanceBetween(topLeft, topRight);
      const widthBottom = distanceBetween(bottomLeft, bottomRight);
      const maxWidth = Math.max(widthTop, widthBottom);
      const heightLeft = distanceBetween(topLeft, bottomLeft);
      const heightRight = distanceBetween(topRight, bottomRight);
      const maxHeight = Math.max(heightLeft, heightRight);

      const sourceTri = cv.matFromArray(4, 1, cv.CV_32FC2, [
        topLeft.x,
        topLeft.y,
        topRight.x,
        topRight.y,
        bottomRight.x,
        bottomRight.y,
        bottomLeft.x,
        bottomLeft.y,
      ]);
      const destinationTri = cv.matFromArray(4, 1, cv.CV_32FC2, [
        0,
        0,
        maxWidth - 1,
        0,
        maxWidth - 1,
        maxHeight - 1,
        0,
        maxHeight - 1,
      ]);
      const transform = cv.getPerspectiveTransform(sourceTri, destinationTri);
      const warped = new cv.Mat();
      const warpedGray = new cv.Mat();
      const thresholded = new cv.Mat();

      cv.warpPerspective(src, warped, transform, new cv.Size(maxWidth, maxHeight));
      cv.cvtColor(warped, warpedGray, cv.COLOR_RGBA2GRAY);
      cv.adaptiveThreshold(
        warpedGray,
        thresholded,
        255,
        cv.ADAPTIVE_THRESH_GAUSSIAN_C,
        cv.THRESH_BINARY,
        21,
        15
      );

      processedMat = thresholded;
      sourceTri.delete();
      destinationTri.delete();
      transform.delete();
      warped.delete();
      warpedGray.delete();
      bestApprox.delete();
    } else {
      const thresholded = new cv.Mat();
      cv.adaptiveThreshold(
        gray,
        thresholded,
        255,
        cv.ADAPTIVE_THRESH_GAUSSIAN_C,
        cv.THRESH_BINARY,
        21,
        15
      );

      processedMat = thresholded;
    }

    const processedImage = drawMatToDataUrl(cv, processedMat);
    const areaRatio = bestArea > 0 ? Number((bestArea / (src.rows * src.cols)).toFixed(3)) : 0;

    processedMat.delete();

    return {
      rawImage,
      processedImage,
      detected: overlayPoints.length === 4,
      overlayPoints,
      areaRatio,
      dimensions: {
        width: sourceCanvas.width,
        height: sourceCanvas.height,
      },
    };
  } finally {
    mats.forEach((mat) => mat.delete());
  }
};

export const analyzeVideoFrame = async (videoElement) => {
  if (!videoElement?.videoWidth || !videoElement?.videoHeight) {
    return {
      rawImage: '',
      processedImage: '',
      detected: false,
      overlayPoints: [],
      areaRatio: 0,
      dimensions: {
        width: 0,
        height: 0,
      },
    };
  }

  const sourceCanvas = createCanvasFromVideo(videoElement);
  return processCanvas(sourceCanvas);
};

export const buildProcessedScan = analyzeVideoFrame;

export const isStableDetection = (currentDetection, previousDetection) => {
  if (!currentDetection?.detected || !previousDetection?.detected) {
    return false;
  }

  const currentPoints = currentDetection.overlayPoints;
  const previousPoints = previousDetection.overlayPoints;

  if (currentPoints.length !== 4 || previousPoints.length !== 4) {
    return false;
  }

  const averageDistance =
    currentPoints.reduce((total, point, index) => total + distanceBetween(point, previousPoints[index]), 0) /
    currentPoints.length;
  const normalizedDistance = averageDistance / Math.max(currentDetection.dimensions.width, currentDetection.dimensions.height, 1);
  const areaDifference = Math.abs((currentDetection.areaRatio || 0) - (previousDetection.areaRatio || 0));

  return normalizedDistance < 0.02 && areaDifference < 0.03;
};
