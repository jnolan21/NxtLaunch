
// This helper function gets the cropped image on load, to put into the profile picture!
/* Sources:
    - https://dev.to/bytebodger/loading-images-with-reactjavascript-3996
    - https://medium.com/@pdx.lucasm/canvas-with-react-js-32e133c05258
    - https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/getContext
    - https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/drawImage
    - https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/toBlob
*/

export default function getCroppedImage(cropPixels, imageSource) {
    return new Promise((resolve) => {
        // Create an HTML image so we can draw it to a <canvas> tag
        const image = new Image();
        image.src = imageSource;
        image.crossOrigin = "anonymous"; // this prevents CORS problems for us

        image.onload = () => {
            // Create a canvas the same size as the crop area the user selected
            const canvas = document.createElement("canvas");
            canvas.width = cropPixels.width;
            canvas.height = cropPixels.height;
            const context = canvas.getContext('2d');

            // Draw ONLY the selected crop area of the image onto the canvas
            context.drawImage(image, cropPixels.x, cropPixels.y, cropPixels.width, cropPixels.height, 0, 0, cropPixels.width, cropPixels.height);

            // Convert the canvas to a File object so it can be uploaded to S3
            canvas.toBlob((blob) => {
                resolve(new File([blob], "profile.jpg", {type: "image/jpeg"}));
            })

        }
    })
}

