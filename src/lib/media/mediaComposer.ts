/**
 * Media composition abstraction for merging trip video clips.
 * Platform-specific implementations will be provided under modules/media-composer.
 */

export interface MergeTripVideosInput {
  tripId: string;
  clipLocalUris: string[];
  outputFileName: string;
}

export interface MergeTripVideosResult {
  localUri: string;
  assetId?: string;
  durationMs?: number;
}

export interface MediaComposer {
  mergeTripVideos(input: MergeTripVideosInput): Promise<MergeTripVideosResult>;
}

/**
 * Placeholder implementation that throws NotImplementedError.
 * Will be replaced with native module (AVFoundation on iOS, Media3 on Android).
 */
export class NotImplementedMediaComposer implements MediaComposer {
  async mergeTripVideos(_input: MergeTripVideosInput): Promise<MergeTripVideosResult> {
    throw new Error(
      'NotImplementedError: Native MediaComposer module is not yet implemented. ' +
        'See modules/media-composer for the native bridge.'
    );
  }
}
