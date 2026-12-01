import { post, customerBaseURL } from "@/lib/fetch";
import { FetchReturnT, FileSource } from "@/types"

interface BodyAnalysisUpsert {
    oldImageFileSource: FileSource,
    newImageFileSource: FileSource,
}

type BodyAnalysisFetchReturnT = {
    content: string
}

export const analysisApi = {
    bodyAnalysisUpsert: async ({
        oldImageFileSource,
        newImageFileSource
    } : BodyAnalysisUpsert) : FetchReturnT<BodyAnalysisFetchReturnT> => {
        const formData = new FormData();
        typeof(oldImageFileSource) !== 'string' ? formData.append('old-image-file-source',oldImageFileSource as File) : null;
        typeof(newImageFileSource) !== 'string' ? formData.append('new-image-file-source',newImageFileSource as File) : null;
        return await post({
            url: `${customerBaseURL}analysis/body/upsert`,
            method: "POST",
            body: formData
        });
    }
}