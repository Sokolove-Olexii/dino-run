import styles from "./MobileUI.module.scss";
import jumpBtn from "../../assets/ui/firstBtn.png";
import downBtn from "../../assets/ui/secondBtn.png";
// import jumpBtn from "../../assets/ui/firstBtn.png"
// import jumpBtn from "../../assets/ui/firstBtn.png"

function MobileUI() {
  return (
    <section className={styles.MobileUI}>
      <div>
        <img src={jumpBtn} alt="#" />
        <img src={downBtn} alt="#" />
      </div>
    </section>
  );
}

export default MobileUI;
