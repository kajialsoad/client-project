package com.live.luplive;

import java.util.List;

public class TagsResponse {

    private boolean status;
    private String message;
    private List<TagItem> tags;

    public boolean isStatus() {
        return status;
    }

    public String getMessage() {
        return message;
    }

    public List<TagItem> getTags() {
        return tags;
    }

    // ---------------- TagItem Class ----------------
    public static class TagItem {

        private TagDetail tag;
        private String assignedAt;
        private String _id;

        public TagDetail getTag() {
            return tag;
        }

        public String getAssignedAt() {
            return assignedAt;
        }

        public String get_id() {
            return _id;
        }
    }

    // ---------------- TagDetail Class ----------------
    public static class TagDetail {

        private String _id;
        private String image;
        private String description;
        private String name;

        public String get_id() {
            return _id;
        }

        public String getImage() {
            return image;
        }

        public String getDescription() {
            return description;
        }

        public String getName() {
            return name;
        }
    }
}
