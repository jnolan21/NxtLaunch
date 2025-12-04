
import Cropper from 'react-easy-crop'
import {useState} from 'react'
import styles from './cropModal.module.css'
import getCroppedImage from '../getCroppedImage.js'

/* Sources for React library to crop images:
    - https://github.com/ValentinH/react-easy-crop
    - https://www.npmjs.com/package/react-easy-crop
*/

function ProfileCropModal(props) {
    // The current crop position inside the image
    const [crop, setCrop] = useState({
        x: 0,
        y: 0
    });
    // The image zoom level
    const [zoom, setZoom] = useState(1);
    // The coordinates for the selected pixel crop area
    const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);

    // Function called when the user hits "Save"
    const createCroppedImage = async() => {
        // Convert the cropped area into an actual File object
        const croppedImageFile = await getCroppedImage(croppedAreaPixels, props.image);
        // Tells the parent component the cropped file is ready
        props.onSave(croppedImageFile);
    }

    // 'react-easy-crop' calls this whenever the crop area changes
    const onCropComplete = (_, croppedPixels) => {
        setCroppedAreaPixels(croppedPixels);
    }

    return (
        <div className={styles.modalOverlay}>
            <div className={styles.modalBody}>
                <h2>Edit Image</h2>

                <div className={styles.cropContainer}>
                    {/* Call the React library */}
                    <Cropper
                        image={props.image}
                        crop={crop}
                        zoom={zoom}
                        aspect={1} // a 1:1 square crops
                        cropShape="round" // Displays as a circle
                        onZoomChange={setZoom}
                        onCropChange={setCrop}
                        onCropComplete={onCropComplete}
                    />
                </div>

                {/* Zoom slider */}
                <div className={styles.controls}>
                    <label>Zoom</label>
                    <input
                        type="range"
                        onChange={(e) => setZoom(e.target.value)}
                        min={1}
                        max={4}
                        step={0.1}
                        value={zoom}
                    />
                </div>

                {/* Control buttons - cancel/save */}
                <div className={styles.buttonRow}>
                    <button onClick={createCroppedImage}>Save changes</button>
                    <button onClick={props.onCancel}>Cancel</button>
                </div>
            </div>
        </div>
    )
}

export default ProfileCropModal