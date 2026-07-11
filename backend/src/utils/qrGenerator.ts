import QRCode from 'qrcode';

/**
 * Generates a Data URL for a QR Code pointing to the asset's safe public route
 * @param assetCode Unique code of the asset
 */
export const generateAssetQR = async (assetCode: string): Promise<string> => {
  try {
    // 2026 Production Standard: Frontend routing structure for public viewing
    const publicUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/public/asset/${assetCode}`;
    
    // Generate base64 Data URL for the image
    const qrDataUrl = await QRCode.toDataURL(publicUrl, {
      errorCorrectionLevel: 'H', // High error correction so it can be scanned easily from screens
      margin: 2,
      width: 300
    });
    
    return qrDataUrl;
  } catch (error) {
    console.error('Error generating QR Code:', error);
    throw new Error('QR Code generation failed');
  }
};