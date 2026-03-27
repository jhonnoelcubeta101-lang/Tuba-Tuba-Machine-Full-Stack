import { TempCard } from "./Temp-card";

export const TempRow = ({ rowTitle, temp_val }) => {
  const { extractionTemp, mixingTemp, dryingTemp } = temp_val;
  return (
    <div className="row temp-row mt-3">
      <div>
        <h4>{rowTitle}</h4>
      </div>
      <div className="col-4">
        <TempCard
          title="Soaking Temp"
          temp={extractionTemp ?? ""}
          row={rowTitle}
        />
      </div>
      <div className="col-4">
        <TempCard title="Mixing Temp" temp={mixingTemp ?? ""} row={rowTitle} />
      </div>
      <div className="col-4">
        <TempCard title="Drying Temp" temp={dryingTemp ?? ""} row={rowTitle} />
      </div>
    </div>
  );
};
