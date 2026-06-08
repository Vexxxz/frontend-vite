import { TransformWrapper, TransformComponent } from "react-zoom-pan-pinch";

export default function ImageZoomModal({ src, alt, onClose }) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50">
      <div className="relative bg-white rounded-lg shadow-lg p-4">
        <button
          className="absolute top-2 right-2 text-gray-700 hover:text-red-600"
          onClick={onClose}>
          &times;
        </button>

        <TransformWrapper
          initialScale={1}
          minScale={0.5}
          maxScale={4}
          doubleClick={{ disabled: true }}
          wheel={{ step: 0.1 }}
          panning={{ velocityDisabled: true }}>
          {({ zoomIn, zoomOut, resetTransform }) => (
            <>
              <div className="flex gap-2 mb-2">
                <button onClick={zoomIn} className="btn">
                  Zoom In
                </button>

                <button onClick={zoomOut} className="btn">
                  Zoom Out
                </button>

                <button onClick={resetTransform} className="btn">
                  Reset
                </button>
              </div>

              <div className="w-100 h-100 flex items-center justify-center bg-gray-100 rounded-lg overflow-hidden">
                <TransformComponent>
                  <img
                    src={src}
                    alt={alt}
                    className="max-w-full max-h-full select-none"
                    draggable={false}
                  />
                </TransformComponent>
              </div>
            </>
          )}
        </TransformWrapper>
      </div>
    </div>
  );
}
