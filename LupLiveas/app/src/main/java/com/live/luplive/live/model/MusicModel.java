package com.live.luplive.live.model;

public class MusicModel {
    private String id;
    private String name;
    private String path;
    private String duration;
    private long durationMs; // ✅ Authoritative duration in milliseconds
    private boolean isAdded;

    public MusicModel(String id, String name, String path, String duration) {
        this.id = id;
        this.name = name;
        this.path = path;
        this.duration = duration;
        this.durationMs = 0; // Will be set from metadata
        this.isAdded = false;
    }

    public MusicModel(String id, String name, String path, String duration, long durationMs) {
        this.id = id;
        this.name = name;
        this.path = path;
        this.duration = duration;
        this.durationMs = durationMs;
        this.isAdded = false;
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getPath() {
        return path;
    }

    public void setPath(String path) {
        this.path = path;
    }

    public String getDuration() {
        return duration;
    }

    public void setDuration(String duration) {
        this.duration = duration;
    }

    public long getDurationMs() {
        return durationMs;
    }

    public void setDurationMs(long durationMs) {
        this.durationMs = durationMs;
    }

    public boolean isAdded() {
        return isAdded;
    }

    public void setAdded(boolean added) {
        isAdded = added;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof MusicModel)) return false;
        MusicModel that = (MusicModel) o;
        return id != null && id.equals(that.id);
    }

    @Override
    public int hashCode() {
        return id != null ? id.hashCode() : 0;
    }
}
