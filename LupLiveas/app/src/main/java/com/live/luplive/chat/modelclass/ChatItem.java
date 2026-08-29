package com.live.luplive.chat.modelclass;

import com.google.gson.annotations.SerializedName;

import java.util.Objects;

public class ChatItem {

    @SerializedName("date")
    private String date;

    @SerializedName("image")
    private String image;

    @SerializedName("giftsvgaImage")
    private String giftsvgaImage;

    @SerializedName("giftImage")
    private String giftImage;

    @SerializedName("svgaImage")
    private String svgaImage;

    @SerializedName("type")
    private int type;


    @SerializedName("senderId")
    private String senderId;

    @SerializedName("messageType")
    private String messageType;

    @SerializedName("topic")
    private String topic;

    @SerializedName("_id")
    private String id;

    @SerializedName("message")
    private String message;

    @SerializedName("relationshipMeta")
    private RelationshipMeta relationshipMeta;

    public String getDate() {
        return date != null ? date : "";
    }

    public String getImage() {
        return image != null ? image : "";
    }

    public String getSvgaImage() {
        return svgaImage;
    }

    public void setSvgaImage(String svgaImage) {
        this.svgaImage = svgaImage;
    }

    public String getGiftsvgaImage() {
        return giftsvgaImage;
    }

    public void setGiftsvgaImage(String giftsvgaImage) {
        this.giftsvgaImage = giftsvgaImage;
    }

    public String getGiftImage() {
        return giftImage;
    }

    public void setGiftImage(String giftImage) {
        this.giftImage = giftImage;
    }

    public int getType() {
        return type;
    }

    public void setType(int type) {
        this.type = type;
    }
    public String getSenderId() {
        return senderId != null ? senderId : "";
    }

    public String getMessageType() {
        return messageType != null ? messageType : "message";
    }

    public String getTopic() {
        return topic != null ? topic : "";
    }

    public String getId() {
        return id != null ? id : "";
    }

    public String getMessage() {
        return message != null ? message : "";
    }

    public RelationshipMeta getRelationshipMeta() {
        return relationshipMeta;
    }

    public void setSenderId(String senderId) {
        this.senderId = senderId;
    }

    public void setMessageType(String messageType) {
        this.messageType = messageType;
    }

    public void setTopic(String topic) {
        this.topic = topic;
    }

    public void setId(String id) {
        this.id = id;
    }


    public void setMessage(String message) {
        this.message = message;
    }

    public void setRelationshipMeta(RelationshipMeta relationshipMeta) {
        this.relationshipMeta = relationshipMeta;
    }

    public static class RelationshipMeta {
        @SerializedName("requestId")
        private String requestId;

        @SerializedName("relationType")
        private String relationType;

        @SerializedName("relationLabel")
        private String relationLabel;

        @SerializedName("status")
        private String status;

        @SerializedName("eventType")
        private String eventType;

        @SerializedName("canRespond")
        private boolean canRespond;

        @SerializedName("actionUserId")
        private String actionUserId;

        @SerializedName("actorUserId")
        private String actorUserId;

        @SerializedName("actorName")
        private String actorName;

        @SerializedName("actorUniqueId")
        private String actorUniqueId;

        public String getRequestId() {
            return requestId;
        }

        public String getRelationType() {
            return relationType;
        }

        public String getRelationLabel() {
            return relationLabel;
        }

        public String getStatus() {
            return status;
        }

        public String getEventType() {
            return eventType;
        }

        public boolean isCanRespond() {
            return canRespond;
        }

        public String getActionUserId() {
            return actionUserId;
        }

        public String getActorUserId() {
            return actorUserId;
        }

        public String getActorName() {
            return actorName;
        }

        public String getActorUniqueId() {
            return actorUniqueId;
        }

        public void setStatus(String status) {
            this.status = status;
        }

        public void setCanRespond(boolean canRespond) {
            this.canRespond = canRespond;
        }
    }

    @Override
    public boolean equals(Object obj) {
        if (this == obj) return true;
        if (obj == null || getClass() != obj.getClass()) return false;
        ChatItem other = (ChatItem) obj;
        return id.equals(other.id) &&
                senderId.equals(other.senderId) &&
                messageType.equals(other.messageType) &&
                ((message == null && other.message == null) || (message != null && message.equals(other.message))) &&
                ((image == null && other.image == null) || (image != null && image.equals(other.image)));
    }

    @Override
    public int hashCode() {
        return Objects.hash(id, senderId, messageType, message, image);
    }

}
