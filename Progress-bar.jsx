export const ProgressBar = ({ title, progress }) => {
  return (
    <div className="loading-con">
      <p className="progress-title">{title}</p>
      <div className="row loading-row">
        <div className="col-11">
          <div className="progress">
            <div
              className="progress-bar bar"
              role="progressbar"
              aria-valuenow={progress}
              style={{ width: `${progress}%` }}
              aria-valuemin="0"
              aria-valuemax="100"
            ></div>
          </div>
        </div>
        <div className="col-1 progress-value">{progress}%</div>
      </div>
    </div>
  );
};
