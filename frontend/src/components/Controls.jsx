import React from 'react';

function Controls({ controls, setControls, disabled }) {
  const handleChange = (field, value) => {
    setControls(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const aspectRatios = [
    { value: '9:16', label: '9:16 (1080×1920)', width: 1080, height: 1920 },
    { value: '16:9', label: '16:9 (1920×1080)', width: 1920, height: 1080 },
    { value: '1:1', label: '1:1 (1080×1080)', width: 1080, height: 1080 },
    { value: '4:5', label: '4:5 (1080×1350)', width: 1080, height: 1350 },
    { value: 'custom', label: 'Custom', width: null, height: null }
  ];

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-6">Generation Settings</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* BPM Input */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            BPM (Beats Per Minute)
          </label>
          <input
            type="number"
            min="1"
            max="300"
            value={controls.bpm}
            onChange={(e) => handleChange('bpm', parseFloat(e.target.value) || 120)}
            disabled={disabled}
            className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
          />
        </div>

        {/* Duration Input */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Total Video Duration (seconds)
          </label>
          <input
            type="number"
            min="1"
            max="600"
            value={controls.duration}
            onChange={(e) => handleChange('duration', parseFloat(e.target.value) || 30)}
            disabled={disabled}
            className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
          />
          <p className="text-xs text-gray-400 mt-1">
            Total length of the final video. Number of segments is calculated from BPM.
          </p>
        </div>

        {/* Aspect Ratio */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Aspect Ratio
          </label>
          <select
            value={controls.aspectRatio}
            onChange={(e) => handleChange('aspectRatio', e.target.value)}
            disabled={disabled}
            className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
          >
            {aspectRatios.map(ratio => (
              <option key={ratio.value} value={ratio.value}>
                {ratio.label}
              </option>
            ))}
          </select>
        </div>

        {/* Custom Width/Height */}
        {controls.aspectRatio === 'custom' && (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Width (pixels)
              </label>
              <input
                type="number"
                min="100"
                max="7680"
                value={controls.customWidth}
                onChange={(e) => handleChange('customWidth', parseInt(e.target.value) || 1080)}
                disabled={disabled}
                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Height (pixels)
              </label>
              <input
                type="number"
                min="100"
                max="7680"
                value={controls.customHeight}
                onChange={(e) => handleChange('customHeight', parseInt(e.target.value) || 1920)}
                disabled={disabled}
                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
              />
            </div>
          </>
        )}
      </div>

      {/* Optional Effects */}
      <div className="mt-6 pt-6 border-t border-gray-700">
        <h3 className="text-xl font-semibold mb-4">Optional Effects</h3>
        <div className="space-y-3">
          <label className="flex items-center cursor-pointer group">
            <input
              type="checkbox"
              checked={controls.enableZoom}
              onChange={(e) => handleChange('enableZoom', e.target.checked)}
              disabled={disabled}
              className="w-5 h-5 rounded bg-gray-700 border-gray-600 text-blue-600 focus:ring-blue-500 focus:ring-2 disabled:opacity-50"
            />
            <span className="ml-3 text-gray-300 group-hover:text-white transition-colors">
              Enable Zoom Effect
            </span>
          </label>

          <label className="flex items-center cursor-pointer group">
            <input
              type="checkbox"
              checked={controls.enableShake}
              onChange={(e) => handleChange('enableShake', e.target.checked)}
              disabled={disabled}
              className="w-5 h-5 rounded bg-gray-700 border-gray-600 text-blue-600 focus:ring-blue-500 focus:ring-2 disabled:opacity-50"
            />
            <span className="ml-3 text-gray-300 group-hover:text-white transition-colors">
              Enable Shake Effect
            </span>
          </label>

          <label className="flex items-center cursor-pointer group">
            <input
              type="checkbox"
              checked={controls.enableRotation}
              onChange={(e) => handleChange('enableRotation', e.target.checked)}
              disabled={disabled}
              className="w-5 h-5 rounded bg-gray-700 border-gray-600 text-blue-600 focus:ring-blue-500 focus:ring-2 disabled:opacity-50"
            />
            <span className="ml-3 text-gray-300 group-hover:text-white transition-colors">
              Enable Rotation Jitter
            </span>
          </label>

          <label className="flex items-center cursor-pointer group">
            <input
              type="checkbox"
              checked={controls.randomOrder}
              onChange={(e) => handleChange('randomOrder', e.target.checked)}
              disabled={disabled}
              className="w-5 h-5 rounded bg-gray-700 border-gray-600 text-blue-600 focus:ring-blue-500 focus:ring-2 disabled:opacity-50"
            />
            <span className="ml-3 text-gray-300 group-hover:text-white transition-colors">
              Random Clip Order
            </span>
          </label>
        </div>
      </div>
    </div>
  );
}

export default Controls;

