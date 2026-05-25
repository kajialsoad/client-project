import React, { useEffect } from "react";

//redux
import { useSelector, connect, useDispatch } from "react-redux";

//serverpath
import { baseURL } from "../util/Config";

//sweet alert
import { alert, warning } from "../util/Alert";

//action
import { deleteGift } from "../store/gift/action";

// type
import { OPEN_GIFT_DIALOG } from "../store/gift/types";

//routing
import { useNavigate } from "react-router-dom";

//image
import noImage from "../assets/images/noImage.png";

import SVGA from "svgaplayerweb";

const normalizeMediaPath = (value) => {
  if (!value || typeof value !== "string") return "";
  const normalizedValue = value.replace(/\\/g, "/");
  if (normalizedValue.startsWith("http://") || normalizedValue.startsWith("https://")) {
    return normalizedValue;
  }
  return `${baseURL}${normalizedValue.replace(/^\/+/, "")}`;
};

const getMediaExtension = (value) =>
  normalizeMediaPath(value).split(".").pop()?.toLowerCase() || "";

const getPreviewFallbackPath = (item) => {
  const thumbnailExtension = getMediaExtension(item?.svgaImage);
  if (["png", "jpg", "jpeg", "webp", "gif"].includes(thumbnailExtension)) {
    return normalizeMediaPath(item?.svgaImage);
  }
  return noImage;
};

const AllGift = (props) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [failedSvgaIndexes, setFailedSvgaIndexes] = React.useState({});

  useEffect(() => {
    setFailedSvgaIndexes({});
    props?.data?.gift?.forEach((gift, index) => {
      const mediaPath = normalizeMediaPath(gift?.image);
      if (mediaPath && getMediaExtension(mediaPath) === "svga") {
        const player = new SVGA.Player(`div[attr="all-gift-${index}"]`);
        const parser = new SVGA.Parser();

        parser.load(mediaPath, (videoItem) => {
          player.setVideoItem(videoItem);
          player.startAnimation();
        }, () => {
          setFailedSvgaIndexes((prev) => ({ ...prev, [index]: true }));
        });
      }
    });
  }, [props?.data?.gift]);

  const handleDelete = (giftId) => {


    const data = warning();
    data
      .then((isDeleted) => {
        if (isDeleted) {
          props.deleteGift(giftId);
          alert("Deleted!", `Gift has been deleted!`, "success");
        }
      })
      .catch((err) => console.log(err));
  };

  const handleEdit = (data) => {


    dispatch({ type: OPEN_GIFT_DIALOG, payload: data });
  };
  return (
    <>
      {props?.data?.gift?.length > 0 ? (
        props?.data?.gift?.map((data, index) => {
          return (
            <>
              <div
                className="col-12 col-sm-12 col-md-6 col-lg-4 col-xl-4 col-xxl-4"
                key={index}
                onClick={() => {
                  sessionStorage.setItem("CategoryId", data._id);
                  // navigate("/admin/giftCategory/gift");
                }}
              >
                <div className="card contact-card card-bg">
                  <div className="card-body p-1">
                    <div className="row px-3 py-4 ">
                      <div className="col-4 ps-4">
                        {getMediaExtension(data?.image) === "svga" && !failedSvgaIndexes[index] ? (
                          <div
                            attr={`all-gift-${index}`}
                            style={{
                              width: "70px",
                              height: "70px",
                              borderRadius: "50%",
                              overflow: "hidden",
                              boxShadow: "0 5px 15px 0 rgb(105 103 103 / 00%)",
                            }}
                            className="mr-3"
                          ></div>
                        ) : (
                          <img
                            src={
                              getMediaExtension(data?.image) === "svga"
                                ? getPreviewFallbackPath(data)
                                : normalizeMediaPath(data?.svgaImage) ||
                                  normalizeMediaPath(data?.image) ||
                                  noImage
                            }
                            width="70px"
                            height="70px"
                            alt="img"
                            style={{
                              objectFit: "contain",
                              borderRadius: "50%",
                            }}
                            className="mr-3"
                          />
                        )}
                      </div>

                      <div
                        className="col-8 text-end pe-4"
                        style={{
                          padding: 0,
                          paddingLeft: 5,
                        }}
                      >
                        <div className="contact-card-info mt-2 mb-5 px-3">
                          <h2 className="text-white">Coin: {data?.coin}</h2>
                        </div>
                        <div className="px-3">
                          <i
                            className="fas fa-edit text-white p-2 bg-primary rounded-circle"
                            style={{ marginRight: 10, fontSize: 25 }}
                            onClick={() => handleEdit(data)}
                          ></i>

                          <i
                            className="fas fa-trash text-white p-2 bg-danger rounded-circle"
                            style={{ marginRight: 10, fontSize: 25 }}
                            onClick={() => handleDelete(data?._id)}
                          ></i>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </>
          );
        })
      ) : (
        <tr>
          <td colSpan="6" align="center">
            Nothing to show!!
          </td>
        </tr>
      )}
    </>
  );
};

export default connect(null, { deleteGift })(AllGift);
