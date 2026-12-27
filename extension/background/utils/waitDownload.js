/**
 * Wait for the end of a download, without a time limit: while the "Save as"
 * dialog is open, Chrome already counts the download as in progress, and the
 * user can take as long as they want.
 * @param {number} downloadId
 * @returns {Promise<boolean>} true if the file was saved, false if canceled or failed
 */
export default function waitDownload(downloadId) {
  const {downloads} = browser;
  return new Promise((resolve, reject) => {
    let stop;
    const onState = (state) => {
      if (state === "in_progress") return;
      stop();
      resolve(state === "complete");
    };
    const onChanged = ({id, state}) => {
      if (id === downloadId && state) onState(state.current);
    };
    const onErased = (id) => {
      if (id === downloadId) onState("erased");
    };

    stop = () => {
      downloads.onChanged.removeListener(onChanged);
      downloads.onErased.removeListener(onErased);
    };

    // Listen first, then look: the end can not be missed in between
    downloads.onChanged.addListener(onChanged);
    downloads.onErased.addListener(onErased);
    downloads.search({id: downloadId}).then(
      ([download]) => onState(download ? download.state : "erased"),
      (e) => {
        stop();
        reject(e);
      }
    );
  });
}
