package com.live.luplive.modelclass;

import com.google.gson.JsonDeserializationContext;
import com.google.gson.JsonDeserializer;
import com.google.gson.JsonElement;
import com.google.gson.JsonObject;
import com.google.gson.annotations.JsonAdapter;
import com.google.gson.annotations.SerializedName;

import java.lang.reflect.Type;
import java.util.List;
import java.util.Objects;

public class BlockedUserListRoot {

	@SerializedName("blockedUsers")
	private List<BlockedUsersItem> blockedUsers;

	@SerializedName("message")
	private String message;

	@SerializedName("status")
	private boolean status;

	@SerializedName("total")
	private int total;

	public int getTotal() {
		return total;
	}

	public List<BlockedUsersItem> getBlockedUsers(){
		return blockedUsers;
	}

	public String getMessage(){
		return message;
	}

	public boolean isStatus(){
		return status;
	}

	public static class BlockedUsersItem{

		@SerializedName("_id")
		private String id;

		@JsonAdapter(ToUserId.Deserializer.class)
		@SerializedName("toUserId")
		private ToUserId toUserId;

		public String getId(){
			return id;
		}

		public ToUserId getToUserId(){
			return toUserId;
		}

		@Override
		public boolean equals(Object o) {
			if (this == o) return true;
			if (o == null || getClass() != o.getClass()) return false;

			BlockedUsersItem that = (BlockedUsersItem) o;

			if (id != null ? !id.equals(that.id) : that.id != null) return false;
			return toUserId != null ? toUserId.equals(that.toUserId) : that.toUserId == null;
		}

		@Override
		public int hashCode() {
			int result = id != null ? id.hashCode() : 0;
			result = 31 * result + (toUserId != null ? toUserId.hashCode() : 0);
			return result;
		}
	}

	public static class ToUserId{

		@SerializedName("country")
		private String country;

		@SerializedName("image")
		private String image;

		@SerializedName("countryFlagImage")
		private String countryFlagImage;

		@SerializedName("name")
		private String name;

		@SerializedName("username")
		private String username;

		@SerializedName("_id")
		private String id;

		public String getCountry(){
			return country;
		}

		public String getImage(){
			return image;
		}

		public String getCountryFlagImage(){
			return countryFlagImage;
		}

		public String getName(){
			return name;
		}

		public String getUsername() {
			return username;
		}

		public String getId(){
			return id;
		}

		@Override
		public boolean equals(Object o) {
			if (this == o) return true;
			if (o == null || getClass() != o.getClass()) return false;

			ToUserId toUserId = (ToUserId) o;
			return Objects.equals(id, toUserId.id)
					&& Objects.equals(name, toUserId.name)
					&& Objects.equals(username, toUserId.username)
					&& Objects.equals(country, toUserId.country)
					&& Objects.equals(image, toUserId.image)
					&& Objects.equals(countryFlagImage, toUserId.countryFlagImage);
		}

		@Override
		public int hashCode() {
			return Objects.hash(id, name, username, country, image, countryFlagImage);
		}

		public static class Deserializer implements JsonDeserializer<ToUserId> {
			@Override
			public ToUserId deserialize(JsonElement json, Type typeOfT, JsonDeserializationContext context) {
				if (json == null || json.isJsonNull()) {
					return null;
				}
				ToUserId user = new ToUserId();
				if (json.isJsonPrimitive()) {
					user.id = json.getAsString();
					return user;
				}
				if (!json.isJsonObject()) {
					return null;
				}
				JsonObject object = json.getAsJsonObject();
				user.id = readId(object);
				user.name = readString(object, "name");
				user.username = readString(object, "username");
				user.image = readString(object, "image");
				user.country = readString(object, "country");
				user.countryFlagImage = readString(object, "countryFlagImage");
				return user;
			}

			private static String readId(JsonObject object) {
				if (object.has("_id") && !object.get("_id").isJsonNull()) {
					JsonElement idElement = object.get("_id");
					if (idElement.isJsonPrimitive()) {
						return idElement.getAsString();
					}
					if (idElement.isJsonObject() && idElement.getAsJsonObject().has("$oid")) {
						return idElement.getAsJsonObject().get("$oid").getAsString();
					}
				}
				return readString(object, "id");
			}

			private static String readString(JsonObject object, String key) {
				if (!object.has(key) || object.get(key).isJsonNull() || !object.get(key).isJsonPrimitive()) {
					return null;
				}
				return object.get(key).getAsString();
			}
		}
	}

}