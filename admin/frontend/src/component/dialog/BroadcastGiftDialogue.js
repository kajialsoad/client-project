import React, { useEffect, useState } from "react";

import { connect, useDispatch, useSelector } from "react-redux";

import {
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Tooltip,
} from "@mui/material";
import { Cancel } from "@mui/icons-material";

import { CLOSE_BROADCASTGIFT_DIALOG } from "../../store/BroadcastGift/types";

import $ from "jquery";
import noImage from "../../assets/images/noImage.png";
import {
  createNewBroadcastGift,
  editBroadcastGift,
} from "../../store/BroadcastGift/action";
import { resolveMediaUrl } from "../../util/Config";

const BroadcastGiftDialog = (props) => {
  const dispatch = useDispatch();

  const { dialog: open, dialogData } = useSelector(
    (state) => state.broadcastgift
  );

  const [mongoId, setMongoId] = useState("");
  const [link, setLink] = useState("");
  const [imageData, setImageData] = useState(null);
  const [imagePath, setImagePath] = useState(null);

  const [errors, setError] = useState({
    link: "",
    image: "",
  });

  $(document).ready(function () {
    $("img").bind("error", function () {
      $(this).attr("src", noImage);
    });
  });

  useEffect(() => {
    if (dialogData) {
      setMongoId(dialogData._id);
      setLink(dialogData.redirectUrl);
      setImagePath(resolveMediaUrl(dialogData.imageUrl));
    }
  }, [dialogData]);

  useEffect(
    () => () => {
      setError({
        link: "",
        image: "",
      });
      setMongoId("");
      setLink("");
      setImageData(null);
      setImagePath(null);
    },
    [open]
  );

  useEffect(() => {
    window.onbeforeunload = closePopup;
    return () => {
      window.onbeforeunload = null;
    };
  }, []);

  const HandleInputImage = (e) => {
    setError({ image: "" });
    if (e.target.files[0]) {
      setImageData(e.target.files[0]);
      const reader = new FileReader();
      reader.addEventListener("load", () => {
        setImagePath(reader.result);
      });
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const closePopup = () => {
    dispatch({ type: CLOSE_BROADCASTGIFT_DIALOG });
  };

  const handleDialogClose = (_, reason) => {
    if (reason === "backdropClick") return;
    closePopup();
  };

  const isValidURL = (url) => {
    if (typeof url !== "string") return false;
    const urlRegex = /^(ftp|http|https):\/[^ "]+$/;
    return urlRegex.test(url) || url?.startsWith("blob:");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if ((!mongoId ? !imageData : !imagePath)) {
      const errs = {};
      if (!isValidURL(link)) {
        errs.link = "Enter Valid Link should be start http:// or https://";
      }
      if (!mongoId) {
        if (!imageData || !imagePath) {
          errs.image = "Broadcast Gift Photo is Required!";
        } else {
          errs.image = "";
        }
      }
      return setError({ ...errs });
    }

    const formData = new FormData();
    formData.append("imageUrl", imageData);
    formData.append("redirectUrl", link);
    formData.append("bannerType", 1);
    formData.append("bannerId", mongoId);

    if (mongoId) {
      props.editBroadcastGift(mongoId, formData);
    } else {
      props.createNewBroadcastGift(formData);
    }
  };

  return (
    <>
      <Dialog
        open={open}
        aria-labelledby="responsive-dialog-title"
        onClose={handleDialogClose}
        disableEscapeKeyDown
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle id="responsive-dialog-title">
          <span className="text-danger font-weight-bold h4"> Broadcast Gift </span>
        </DialogTitle>

        <IconButton style={{ position: "absolute", right: 0 }}>
          <Tooltip title="Close">
            <Cancel className="text-danger" onClick={closePopup} />
          </Tooltip>
        </IconButton>

        <DialogContent>
          <div className="modal-body pt-1 px-1 pb-3">
            <div className="d-flex flex-column">
              <form>
                <div className="form-group">
                  <label className="mb-2 text-gray">Link</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="https://www.google.com"
                    value={link}
                    onChange={(e) => {
                      setLink(e.target.value);
                      if (!e.target.value) {
                        return setError({ ...errors, link: "Link is Required!" });
                      } else {
                        return setError({ ...errors, link: "" });
                      }
                    }}
                  />
                  {errors.link && (
                    <div className="ml-2 mt-1">
                      <div className="pl-1 text__left">
                        <span className="text-red">{errors.link}</span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="form-group mt-4">
                  <label className="mb-2 text-gray">Broadcast Gift Asset (AE Alpha Video / SVGA / WebP / Image)</label>
                  <input
                    type="file"
                    className="form-control form-control-sm"
                    accept=".svga,.webp,.webm,.mov,.mp4,.mp3,.wav,.png,.jpg,.jpeg,.gif,video/webm,video/mp4,video/quicktime,image/png,image/jpeg,image/webp,image/gif"
                    required=""
                    onChange={HandleInputImage}
                  />
                  <small className="text-muted mt-1 d-block" style={{ fontSize: "11px" }}>
                    Supported: AE Alpha Video (.webm, .mov, .mp4), .svga, .webp, .mp3, .png, .jpg
                  </small>
                  {errors.image && (
                    <div className="ml-2 mt-1">
                      <div className="pl-1 text__left">
                        <span className="text-red">{errors.image}</span>
                      </div>
                    </div>
                  )}

                  {imagePath && (
                    <img
                      height="70px"
                      width="70px"
                      alt="broadcastgift"
                      src={imagePath}
                      style={{
                        boxShadow: "0 5px 15px 0 rgb(105 103 103 / 0%)",
                        borderRadius: 10,
                        marginTop: 10,
                        float: "left",
                        objectFit: "cover",
                      }}
                    />
                  )}
                </div>

                <div className={imagePath ? "mt-5 pt-5" : "mt-5"}>
                  <button
                    type="button"
                    className="btn btn-outline-info ml-2 btn-round float__right icon_margin"
                    onClick={closePopup}
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    className="btn btn-round float__right btn-danger"
                    onClick={handleSubmit}
                  >
                    Submit
                  </button>
                </div>
              </form>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default connect(null, {
  createNewBroadcastGift,
  editBroadcastGift,
})(BroadcastGiftDialog);
