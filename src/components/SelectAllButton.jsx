import styles from "../styles/Upgrade.module.css";

export default function SelectAllButton(props) {
  const { setCatsArray, catsArray, count } = props;

  return (
    <>
      {count > 0 ? (
        <>
          <button onClick={deselectAllToTransfer} className={styles.buttonSecondary + " " + styles.button}>
            Deselect All
          </button>
        </>
      ) : (
        <>
          <button onClick={selectAllToTransfer} className={styles.buttonSecondary + " " + styles.button}>
            &nbsp;&nbsp;Select All&nbsp;&nbsp;&nbsp;
          </button>
        </>
      )}
    </>
  );

  function selectAllToTransfer() {
    let tempOriginalCatsArray = [];
    for (let key of Object.keys(catsArray)) {
      let element = catsArray[key];
      tempOriginalCatsArray.push({ ...element, selected: true });
    }
    setCatsArray(tempOriginalCatsArray);
  }

  function deselectAllToTransfer() {
    let tempOriginalCatsArray = [];
    for (let key of Object.keys(catsArray)) {
      let element = catsArray[key];
      tempOriginalCatsArray.push({ ...element, selected: false });
    }
    setCatsArray(tempOriginalCatsArray);
  }
}
